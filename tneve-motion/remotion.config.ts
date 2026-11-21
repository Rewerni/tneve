import {Config} from '@remotion/cli/config';

// Qualidade de master para edição (CapCut re-encoda depois).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(14);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709'); // yuv420p range TV + tags BT.709 (cores consistentes no CapCut)
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
