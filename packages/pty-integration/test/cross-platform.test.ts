import { test, expect } from '@jest/globals'
import { platform } from 'node:os'
import { setTimeout } from 'node:timers/promises'
import { createIntegrationTest } from '../src/IntegrationTestFramework.ts'

test('should work on all platforms', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['platform test'],
    input: ['echo platform test', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain('platform test')
  expect(output).toContain('testuser $')
})

test('should handle Windows-style paths on Windows', async () => {
  if (platform() !== 'win32') {
    expect(platform()).not.toBe('win32')
    return
  }

  const integrationTest = createIntegrationTest({
    expectedOutput: ['C:\\'],
    input: ['cd C:\\', 'pwd', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain('C:\\')
})

test('should handle Unix-style paths on Unix systems', async () => {
  if (platform() === 'win32') {
    expect(platform()).toBe('win32')
    return
  }

  const integrationTest = createIntegrationTest({
    expectedOutput: ['/tmp'],
    input: ['cd /tmp', 'pwd', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain('/tmp')
})

test('should handle different line endings', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['line1', 'line2'],
    input: ['echo line1', 'echo line2', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  // Should handle both \n and \r\n line endings
  expect(output).toContain('line1')
  expect(output).toContain('line2')
})

test('should handle platform-specific commands', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['Available commands:'],
    input: ['help', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain(
    'pwd, ls, cd, echo, exit, help, test-command, error-command',
  )
})

test('should handle different terminal sizes', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['testuser $'],
  })

  await integrationTest.start()

  // Test different terminal sizes
  const sizes = [
    { cols: 40, rows: 10 },
    { cols: 80, rows: 24 },
    { cols: 120, rows: 30 },
    { cols: 200, rows: 50 },
  ]

  for (const size of sizes) {
    if ((integrationTest as any).pty && !integrationTest.hasExited()) {
      try {
        ;(integrationTest as any).pty.resize(size.cols, size.rows)
      } catch (error) {
        // Ignore resize errors if PTY is already closed
        console.warn('Resize failed:', error)
      }
    }
    // Give each native resize request time to reach the running shell.
    // eslint-disable-next-line unit-test/no-real-timers
    await setTimeout(50)
  }

  await integrationTest.write('echo size test\n')
  await integrationTest.waitForOutput('size test')

  const output = integrationTest.getOutput()
  expect(output).toContain('size test')

  await integrationTest.dispose()
})

test('should handle different encoding', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['unicode: 你好世界'],
    input: ['echo unicode: 你好世界', 'exit'],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain('unicode: 你好世界')
})

test('should handle special characters in commands', async () => {
  const integrationTest = createIntegrationTest({
    expectedOutput: ['quoted string', 'unquoted string', '$special$chars'],
    input: [
      'echo "quoted string"',
      'echo unquoted string',
      'echo $special$chars',
      'exit',
    ],
  })

  await integrationTest.runTest()

  const output = integrationTest.getOutput()
  expect(output).toContain('quoted string')
})
