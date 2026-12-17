import parser from '@typescript-eslint/parser';
import ts from '@typescript-eslint/eslint-plugin';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
export default [{files:['src/**/*.{ts,tsx}'],languageOptions:{parser,parserOptions:{ecmaVersion:2022,sourceType:'module',ecmaFeatures:{jsx:true}},globals:{...globals.browser}},plugins:{'@typescript-eslint':ts,'react-hooks':hooks},rules:{'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}],'react-hooks/rules-of-hooks':'error','react-hooks/exhaustive-deps':'warn'}}];
