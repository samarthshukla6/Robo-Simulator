/* eslint-disable no-restricted-globals */
import { TransformersJSWorkerHandler } from "@built-in-ai/transformers-js";

const handler = new TransformersJSWorkerHandler();

self.onmessage = (msg: MessageEvent) => {
  handler.onmessage(msg);
};

