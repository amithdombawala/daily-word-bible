import React from "react";
import { Composition } from "remotion";
import { DailyWordFilm } from "./DailyWordFilm";
export const RemotionRoot = () => <Composition id="DailyWordFilm" component={DailyWordFilm} durationInFrames={5400} fps={30} width={1920} height={1080} />;