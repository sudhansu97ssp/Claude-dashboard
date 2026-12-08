import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'data-questions-f', test: /[/\\]src[/\\]data[/\\]questionsF\d+\./i },
            { name: 'data-questions-p', test: /[/\\]src[/\\]data[/\\]questionsP\d+\./i },
            { name: 'data-questions-j', test: /[/\\]src[/\\]data[/\\]questionsJ\d+\./i },
            { name: 'data-questions-ja', test: /[/\\]src[/\\]data[/\\]questionsJa\d+\./i },
            { name: 'data-questions-index', test: /[/\\]src[/\\]data[/\\]questions\./i },
            { name: 'data-lessons', test: /[/\\]src[/\\]data[/\\]lessons/i },
          ],
        },
      },
    },
  },
})
