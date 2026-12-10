import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';

export default {
    input: 'src/main.jsx',
    // external: ['react', 'react-dom'], // Add your peer dependencies here
    output: [
        {
            dir: 'dist/esm',
            format: 'esm',
            sourcemap: true,
            preserveModules: true, // Keep file structure for better tree-shaking
        },
        {
            dir: 'dist/cjs',
            format: 'cjs',
            sourcemap: true,
            exports: 'named',
            preserveModules: true,
        }
    ],
    plugins: [
        resolve(),
        commonjs(),
        babel({
            babelHelpers: 'bundled',
            presets: ['@babel/preset-react'],
            extensions: ['.js', '.jsx']
        }),
        terser(), // Minify your production code
    ]
};