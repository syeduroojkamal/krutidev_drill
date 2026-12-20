import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

function getBasePath(): string {
  if (process.env.GITHUB_PAGES !== 'true') return '/'

  const repositoryName = process.env.GITHUB_REPOSITORY?.match(/^[^/]+\/([^/]+)$/)?.[1]
  if (!repositoryName) {
    throw new Error('Set GITHUB_REPOSITORY as OWNER/REPOSITORY when building for GitHub Pages.')
  }

  return `/${repositoryName}/`
}

const base = getBasePath()

export default defineConfig({
  base,
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
