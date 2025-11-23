import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

export function TestInvoke() {
  const [result, setResult] = useState<string>('')

  const testInvoke = async () => {
    try {
      console.log('invoke function:', typeof invoke)
      console.log('invoke object:', invoke)

      if (!invoke) {
        setResult('❌ invoke is undefined!')
        return
      }

      const res = await invoke<string>('test_command')
      console.log('Invoke result:', res)
      setResult('✅ Invoke works! Result: ' + res)
    } catch (error) {
      console.error('Invoke error:', error)
      setResult('❌ Invoke failed: ' + (error as Error).message)
    }
  }

  return (
    <div style={{ padding: '20px', background: 'yellow', margin: '10px' }}>
      <h3>🔬 测试Tauri Invoke</h3>
      <button onClick={testInvoke} style={{ padding: '10px', fontSize: '16px' }}>
        测试Invoke
      </button>
      <div style={{ marginTop: '10px', fontWeight: 'bold' }}>{result}</div>
    </div>
  )
}
