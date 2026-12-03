import { createTheme } from '@mantine/core';

export const mantineXpTheme = createTheme({
  fontFamily: 'Tahoma, "Trebuchet MS", "Segoe UI", sans-serif',
  fontFamilyMonospace: '"Lucida Console", Consolas, "Courier New", monospace',
  primaryColor: 'xpBlue',
  defaultRadius: 'xs',
  colors: {
    xpBlue: [
      '#edf4ff',
      '#d5e4ff',
      '#a8c7ff',
      '#78a7ff',
      '#518cff',
      '#397bfe',
      '#245edc',
      '#1941a5',
      '#103284',
      '#00256e',
    ],
  },
  components: {
    TextInput: {
      styles: {
        input: {
          borderColor: '#7f9db9',
          borderRadius: 0,
          backgroundColor: '#ffffff',
          fontSize: '12px',
          minHeight: '26px',
        },
        label: {
          fontSize: '12px',
          fontWeight: 600,
          color: '#111111',
          marginBottom: '4px',
        },
      },
    },
    PasswordInput: {
      styles: {
        input: {
          borderColor: '#7f9db9',
          borderRadius: 0,
          backgroundColor: '#ffffff',
          fontSize: '12px',
          minHeight: '26px',
        },
      },
    },
  },
});
