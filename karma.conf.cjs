/* ============================================================
   karma.conf.cjs — Entorno de pruebas unitarias
   - Karma levanta un navegador (Chrome sin ventana) y ejecuta
     las pruebas escritas con Jasmine.
   - Webpack + Babel traducen JSX y módulos ES antes de correrlas.
   - babel-plugin-istanbul instrumenta el código de src/ para
     medir la cobertura, que karma-coverage escribe en coverage/.
   ============================================================ */
const path = require('path');

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],

    // setup.js primero; después todos los archivos *.spec.js y *.spec.jsx
    files: [
      { pattern: 'src/test/setup.js', watched: false },
      { pattern: 'src/**/*.spec.@(js|jsx)', watched: false },
      // imágenes servidas pero no incluidas como scripts
      { pattern: 'public/img/**/*', included: false, served: true, watched: false }
    ],
    proxies: { '/img/': '/base/public/img/' },
    preprocessors: {
      'src/test/setup.js': ['webpack'],
      'src/**/*.spec.@(js|jsx)': ['webpack']
    },

    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          // package.json usa "type": "module"; esto permite importar sin escribir la extensión .js/.jsx
          { test: /\.m?jsx?$/, resolve: { fullySpecified: false } },
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                babelrc: false,
                configFile: false,
                presets: [
                  ['@babel/preset-env', { targets: { chrome: '110' } }],
                  ['@babel/preset-react', { runtime: 'automatic' }]
                ],
                // Instrumenta solo el código de la app, no las pruebas.
                plugins: [
                  ['istanbul', { exclude: ['**/*.spec.js', '**/*.spec.jsx', 'src/test/**', 'src/main.jsx'] }]
                ]
              }
            }
          },
          // Las hojas de estilo no se necesitan en las pruebas.
          { test: /\.css$/, use: path.resolve(__dirname, 'src/test/css-vacio.cjs') }
        ]
      }
    },

    client: {
      jasmine: { random: true, timeoutInterval: 5000 },
      clearContext: false // deja visible el reporte HTML en el navegador
    },

    reporters: ['spec', 'kjhtml', 'coverage'],
    specReporter: { suppressSkipped: true, showSpecTiming: true },

    coverageReporter: {
      dir: path.join(__dirname, 'coverage'),
      reporters: [
        { type: 'html', subdir: 'html' },
        { type: 'text-summary' },
        { type: 'text', subdir: '.', file: 'resumen.txt' },
        { type: 'lcovonly', subdir: '.', file: 'lcov.info' }
      ],
      check: {
        global: { statements: 80, branches: 70, functions: 80, lines: 80 }
      }
    },

    browsers: ['ChromeHeadlessSinSandbox'],
    customLaunchers: {
      ChromeHeadlessSinSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-gpu']
      }
    },

    singleRun: true,
    autoWatch: false,
    browserNoActivityTimeout: 60000
  });
};
