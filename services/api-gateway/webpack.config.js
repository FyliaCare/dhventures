const nodeExternals = require('webpack-node-externals');
const { RunScriptWebpackPlugin } = require('run-script-webpack-plugin');

module.exports = function (options, webpack) {
  return {
    ...options,
    entry: ['webpack/hot/poll?100', options.entry],
    externals: [
      nodeExternals({
        allowlist: ['webpack/hot/poll?100'],
      }),
    ],
    plugins: [
      ...options.plugins,
      new webpack.HotModuleReplacementPlugin(),
      new webpack.WatchIgnorePlugin({
        paths: [/\.js$/, /\.d\.ts$/],
      }),
      new RunScriptWebpackPlugin({
        name: options.output.filename,
        autoRestart: false,
      }),
    ],
    resolve: {
      ...options.resolve,
      fallback: {
        ...options.resolve?.fallback,
      },
    },
    ignoreWarnings: [
      {
        module: /node_modules\/@mapbox\/node-pre-gyp/,
      },
      {
        module: /node_modules\/@nestjs\/graphql/,
      },
    ],
  };
};
