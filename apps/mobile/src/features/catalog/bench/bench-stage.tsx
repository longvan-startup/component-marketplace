/** The live demo. Knobs, autoplay and theme are posted into it, never reloaded. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'

import type { DemoValues } from '../../../data/web-copy/demo'
import { benchCopy } from '../../../i18n/catalog/bench'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, STAGE_LIGHT, WHITE, ZINC } from '../../../theme/scale'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../web-url'

type StageTheme = 'dark' | 'light'
type DemoMessage =
  | { type: 'knobs'; values: DemoValues }
  | { type: 'autoplay'; on: boolean }
  | { type: 'theme'; theme: StageTheme }

const FORWARD_READY = `window.addEventListener('message', function (event) {
  var data = event.data
  if (data && data.source === 'luva-demo' && data.type === 'ready') {
    window.ReactNativeWebView.postMessage('ready')
  }
}); true`

function script(message: DemoMessage): string {
  const payload = JSON.stringify({ source: 'luva-demo', version: 1, ...message })
  return `window.postMessage(${payload}, '*'); true`
}

export function BenchStage({
  slug,
  opened,
  values,
  playing,
  stageTheme,
}: {
  slug: string
  /** the frame waits for the opening motion, like the web */
  opened: boolean
  values: DemoValues
  playing: boolean
  stageTheme: StageTheme
}) {
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const web = useRef<WebView<object>>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [initialTheme] = useState(stageTheme)
  const uri = `${WEB_BASE_URL}/${locale}/runtime/${slug}?theme=${initialTheme}&embed=1`

  const send = useCallback((message: DemoMessage) => {
    web.current?.injectJavaScript(script(message))
  }, [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => send({ type: 'knobs', values }))
    return () => cancelAnimationFrame(frame)
  }, [send, values])
  useEffect(() => send({ type: 'autoplay', on: playing }), [send, playing])
  useEffect(() => send({ type: 'theme', theme: stageTheme }), [send, stageTheme])

  const sendAll = () => {
    send({ type: 'knobs', values })
    send({ type: 'autoplay', on: playing })
    send({ type: 'theme', theme: stageTheme })
  }
  const light = stageTheme === 'light'
  const ink = alpha(light ? BLACK : WHITE, 0.8)
  return (
    <View
      style={[
        styles.stage,
        {
          backgroundColor: light ? STAGE_LIGHT : ZINC[950],
          borderColor: alpha(light ? BLACK : WHITE, 0.1),
        },
      ]}
    >
      {opened && status !== 'failed' ? (
        <WebView
          ref={web}
          source={{ uri }}
          style={[styles.web, status === 'loading' && styles.hidden]}
          originWhitelist={['https://*', 'http://*']}
          injectedJavaScriptBeforeContentLoaded={FORWARD_READY}
          onMessage={(event) => {
            if (event.nativeEvent.data === 'ready') sendAll()
          }}
          javaScriptEnabled
          domStorageEnabled
          nestedScrollEnabled
          overScrollMode="never"
          mediaPlaybackRequiresUserAction={false}
          onLoadEnd={() => {
            setStatus((current) => (current === 'failed' ? current : 'ready'))
            sendAll()
          }}
          onError={() => setStatus('failed')}
          onHttpError={(event) => {
            if (event.nativeEvent.url.includes('/runtime/')) setStatus('failed')
          }}
        />
      ) : null}
      {status === 'ready' ? null : (
        <View style={[StyleSheet.absoluteFill, styles.notice]}>
          <Text accessibilityLiveRegion="polite" style={[styles.text, { color: ink }]}>
            {status === 'failed' ? m.previewFailed : m.loadingPreview}
          </Text>
          {status === 'failed' ? (
            <Button
              label={benchCopy[locale].source.reload}
              variant="secondary"
              size="sm"
              onPress={() => setStatus('loading')}
            />
          ) : null}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { flex: 1, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
  hidden: { opacity: 0 },
  notice: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  text: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
})
