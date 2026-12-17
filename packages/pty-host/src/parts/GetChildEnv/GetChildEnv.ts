interface ChildEnvOptions {
  // env comes from RPC input and may be null
  readonly env?: Readonly<Record<string, string | undefined>> | null
  readonly parentEnv?: Readonly<NodeJS.ProcessEnv>
  readonly platform?: NodeJS.Platform
}

export const getChildEnv = ({ env = {}, parentEnv = process.env, platform = process.platform }: ChildEnvOptions = {}): NodeJS.ProcessEnv => {
  const childEnv = env ? { ...parentEnv, ...env } : { ...parentEnv }
  if (platform === 'win32') {
    const pathOverride = Object.entries(env || {}).find(([key]) => key.toLowerCase() === 'path')
    const searchPath = pathOverride ? String(pathOverride[1]) : parentEnv.PATH || ''
    for (const key of Object.keys(childEnv)) {
      if (key.toLowerCase() === 'path') delete childEnv[key]
    }
    childEnv.Path = searchPath
  }
  return childEnv
}
