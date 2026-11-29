module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Text/TextInput must come from the app wrapper so the app font is applied.
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'react-native',
            importNames: ['Text', 'TextInput'],
            message: "Import Text/TextInput from '@/components/ui/Text' so the app font is applied.",
          },
        ],
      },
    ],
  },
};
