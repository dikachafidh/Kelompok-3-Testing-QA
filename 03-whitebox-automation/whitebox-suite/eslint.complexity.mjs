import tsParser from '@typescript-eslint/parser';
export default [{ files: ['**/*.ts','**/*.tsx'], languageOptions:{parser:tsParser, parserOptions:{ecmaFeatures:{jsx:true}}}, rules:{ complexity:['warn',10] } }];
