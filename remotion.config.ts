import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.overrideWebpackConfig((currentConfiguration) => ({
  ...currentConfiguration,
  resolve: {
    ...currentConfiguration.resolve,
    extensionAlias: {
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ...currentConfiguration.resolve?.extensionAlias,
    },
  },
}));
