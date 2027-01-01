import {
  buildGtagBootstrapScript,
  gaDisableKey,
  isTrackablePath,
  shouldEnableAnalyticsForHost,
} from '~~/shared/utils/analytics'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    __ramenGaInitialized?: string
  }
}

function setAnalyticsDisabled(measurementId: string, disabled: boolean) {
  ;(window as unknown as Record<string, unknown>)[gaDisableKey(measurementId)] = disabled
}

function initGtagOnClient(measurementId: string) {
  window.dataLayer = window.dataLayer || []
  function gtag(..._args: unknown[]) {
    // GA4 gtag.js expects the Arguments object rather than an Array in dataLayer
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag = gtag
  if (window.__ramenGaInitialized !== measurementId) {
    window.__ramenGaInitialized = measurementId
    gtag('js', new Date())
    gtag('config', measurementId)
  }
}

export default defineNuxtPlugin(() => {
  const { gaMeasurementId, previewMode } = useRuntimeConfig().public
  const route = useRoute()

  const host = import.meta.server
    ? useRequestHeader('host') || useRequestURL().hostname
    : window.location.hostname

  const enabledId = shouldEnableAnalyticsForHost({
    measurementId: gaMeasurementId,
    previewMode,
    host,
  })
  if (!enabledId) return

  const shouldLoad = ref(isTrackablePath(route.path))

  useHead(
    computed(() => {
      if (!shouldLoad.value) return {}
      return {
        script: [
          {
            key: 'ga4-src',
            src: `https://www.googletagmanager.com/gtag/js?id=${enabledId}`,
            async: true,
          },
          {
            key: 'ga4-init',
            textContent: buildGtagBootstrapScript(enabledId),
          },
        ],
      }
    }),
  )

  if (!import.meta.client) return

  setAnalyticsDisabled(enabledId, !shouldLoad.value)
  if (shouldLoad.value) {
    initGtagOnClient(enabledId)
  }

  const router = useRouter()
  router.beforeEach((to) => {
    setAnalyticsDisabled(enabledId, !isTrackablePath(to.path))
  })
  router.afterEach((to) => {
    if (!isTrackablePath(to.path)) return
    shouldLoad.value = true
    initGtagOnClient(enabledId)
  })
})
