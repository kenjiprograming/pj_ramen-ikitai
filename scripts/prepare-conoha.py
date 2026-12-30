"""Prepare a private Supabase import from a ConoHa snapshot. Run with Python 3.9+.

Inputs in the snapshot directory: public.tar, html.tar, and UTF-8 JSON arrays
ramens.json and articles.json exported from the restored MySQL database.
Upload the generated images to ramen-images before applying import.sql.
"""
import argparse
import hashlib
import html
import json
import os
import re
import tarfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit


JST = timezone(timedelta(hours=9))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_rows(path):
    rows = json.loads(path.read_text(encoding="utf-8"))
    indexed = {row["id"]: row for row in rows}
    require(rows and len(indexed) == len(rows), f"Empty or duplicate IDs in {path}")
    require(all(type(key) is int and key > 0 for key in indexed), f"Invalid IDs in {path}")
    return indexed


def read_file(archive, name):
    member = archive.getmember(name)
    require(member.isfile(), f"Not a regular file: {name}")
    return archive.extractfile(member).read()


def detail_ids(archive, section):
    pattern = re.compile(rf"public/{section}/ramen-(\d+)\.html")
    return {int(match[1]) for name in archive.getnames() if (match := pattern.fullmatch(name))}


def normalize_times(row):
    for key in ("created_at", "updated_at"):
        timestamp = datetime.fromisoformat(row[key])
        require(timestamp.tzinfo is None, f"Unexpected timezone for {row['id']}")
        # mysqldump exports TIMESTAMP in UTC. The legacy app read it in JST
        # and serialized that wall time with a UTC suffix in ramen.txt.
        row[key] = timestamp.replace(tzinfo=timezone.utc).astimezone(JST).isoformat()


def prepare_ramens(rows, public, pages, images):
    source = json.loads(read_file(public, "storage/app/ramen.txt"))
    published = {row["id"]: row for row in source}
    require(len(source) == len(published), "Duplicate ramen IDs in ramen.txt")
    require(rows.keys() == published.keys() == detail_ids(pages, "detail"), "Ramen ID mismatch")
    for key, row in rows.items():
        normalize_times(row)
        expected = published[key]
        for field in ("created_at", "updated_at"):
            expected[field] = datetime.fromisoformat(expected[field].replace("Z", "+09:00")).isoformat()
        require(row == expected, f"ramen.txt differs from MySQL for ID {key}")
        page = html.unescape(read_file(pages, f"public/detail/ramen-{key}.html").decode())
        require(row["name"] in page, f"Ramen title mismatch for ID {key}")
        require(urlsplit(row["url"]).scheme in ("https", "http"), f"Invalid URL for ID {key}")
        row["day_close"] = row["day_close"].split(",") if row["day_close"] else []
        for field in ("date_open", "time_open_2", "time_close_2"):
            row[field] = row[field] or None
        require(bool(row["time_open_2"]) == bool(row["time_close_2"]), f"Incomplete hours for ID {key}")
        image = row["image"]
        if not image:
            row["image"] = None
            continue
        require(re.fullmatch(r"[\w.-]+\.(jpg|png|webp)", image) and image in page, f"Image mismatch for ID {key}")
        data = read_file(public, "storage/app/public/upload/" + image)
        require(0 < len(data) <= 5242880, f"Invalid image size for ID {key}")
        row["image"] = f"ramens/{key}-{image}"
        images[row["image"]] = data


def prepare_articles(rows, public, pages):
    listing = read_file(pages, "public/article/ramen-list.html").decode()
    linked = {int(key) for key in re.findall(r'href="[^"]*/article/ramen-(\d+)\.html"', listing)}
    require(linked == detail_ids(pages, "article") and linked <= rows.keys(), "Article ID mismatch")
    require(linked, "No published articles found")
    top = json.loads(read_file(public, "storage/app/article.txt"))
    require(all(item["id"] in linked for item in top), "Unlisted article on the homepage")
    for key, row in rows.items():
        normalize_times(row)
        row["published"] = key in linked
        if row["published"]:
            page = read_file(pages, f"public/article/ramen-{key}.html").decode()
            require(row["title"] in html.unescape(page) and row["content"] in page, f"Article mismatch for ID {key}")
        else:
            require(row["title"] not in html.unescape(listing), f"Unlinked article in listing: {key}")


def import_sql(ramens, articles):
    lines = ["BEGIN;", "LOCK TABLE public.ramens, public.articles IN ACCESS EXCLUSIVE MODE;",
             "DO $$ BEGIN IF EXISTS (SELECT FROM public.ramens) OR EXISTS (SELECT FROM public.articles) "
             "THEN RAISE EXCEPTION 'Target tables must be empty'; END IF; END $$;"]
    for table, rows in (("ramens", ramens), ("articles", articles)):
        data = json.dumps(list(rows.values()), ensure_ascii=False).replace("'", "''")
        lines.append(f"INSERT INTO public.{table} SELECT * FROM jsonb_populate_recordset("
                     f"NULL::public.{table}, '{data}'::jsonb);")
        lines.append(f"ALTER TABLE public.{table} ALTER COLUMN id RESTART WITH {max(rows) + 1};")
    return "\n".join(lines + ["COMMIT;", ""])


def build_manifest(ramens, articles, images):
    image_entries = [
        {
            "ramen_id": key,
            "path": row["image"],
            "size": len(images[row["image"]]),
            "sha256": hashlib.sha256(images[row["image"]]).hexdigest(),
        }
        for key, row in sorted(ramens.items())
        if row["image"]
    ]
    return {
        "ramen_ids": sorted(ramens),
        "ramen_next_id": max(ramens) + 1,
        "published_article_ids": sorted(key for key, row in articles.items() if row["published"]),
        "draft_article_ids": sorted(key for key, row in articles.items() if not row["published"]),
        "article_next_id": max(articles) + 1,
        "images": image_entries,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    ramens = read_rows(args.snapshot / "ramens.json")
    articles = read_rows(args.snapshot / "articles.json")
    images = {}
    with tarfile.open(args.snapshot / "public.tar") as public, tarfile.open(args.snapshot / "html.tar") as pages:
        prepare_ramens(ramens, public, pages, images)
        prepare_articles(articles, public, pages)
    os.umask(0o077)
    args.output.mkdir()
    (args.output / "ramens").mkdir()
    for name, data in images.items():
        (args.output / name).write_bytes(data)
    (args.output / "import.sql").write_text(import_sql(ramens, articles), encoding="utf-8")
    manifest = build_manifest(ramens, articles, images)
    (args.output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Ramens: {len(ramens)}, images: {len(images)}, articles: {len(articles)}")
    print("Draft IDs:", manifest["draft_article_ids"])


if __name__ == "__main__":
    main()
