module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Text/TextInput must come from the app wrapper so the app font is applied, and
    // alerts/toasts go through the in-app dialog and toast so they match the brand.
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'react-native',
            importNames: ['Text', 'TextInput'],
            message: "Import Text/TextInput from '@/components/ui/Text' so the app font is applied.",
          },
          {
            name: 'react-native',
            importNames: ['Alert', 'ToastAndroid'],
            message:
              "Use showDialog/confirmDialog or toast from '@/components/feedback' instead of native alerts and toasts.",
          },
        ],
      },
    ],
  },
};
