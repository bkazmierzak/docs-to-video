import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { EdgeTTS } from "node-edge-tts";
import type { TtsProviderMode } from "../config.js";

const execFileAsync = promisify(execFile);

export interface SynthesizeResult {
  providerUsed: "edge" | "system";
}

async function verifyAudioFile(filePath: string): Promise<void> {
  const stats = await fs.stat(filePath);
  if (!stats.isFile() || stats.size < 1024) {
    throw new Error(
      `Generated audio file is missing or too small (${stats.size} bytes): ${filePath}`
    );
  }
}

async function synthesizeWithEdgeTts(
  text: string,
  outMp3Path: string,
  voice: string
): Promise<void> {
  const langMatch = voice.match(/^([a-z]{2,3}-[A-Z]{2})/);
  const lang = langMatch?.[1] || "en-US";

  const tts = new EdgeTTS({
    voice,
    lang,
    outputFormat: "audio-24khz-96kbitrate-mono-mp3",
    timeout: 25000,
  });

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error("Edge TTS synthesis timed out after 25s"));
    }, 25000);
  });

  await Promise.race([tts.ttsPromise(text, outMp3Path), timeoutPromise]);
  await verifyAudioFile(outMp3Path);
}

async function synthesizeWithSystemSay(
  text: string,
  outMp3Path: string,
  voice: string
): Promise<void> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "docs-to-video-tts-"));
  const txtPath = path.join(tmpDir, "narration.txt");
  const aiffPath = path.join(tmpDir, "narration.aiff");

  // If the configured voice looks like an Edge voice (e.g. en-US-AndrewNeural),
  // use macOS Samantha as the clean local fallback voice.
  const macVoice = voice.includes("Neural") ? "Samantha" : voice || "Samantha";

  try {
    await fs.writeFile(txtPath, text, "utf-8");
    await execFileAsync("/usr/bin/say", [
      "-v",
      macVoice,
      "-r",
      "185",
      "-f",
      txtPath,
      "-o",
      aiffPath,
    ]);

    await execFileAsync("ffmpeg", [
      "-y",
      "-i",
      aiffPath,
      "-ar",
      "44100",
      "-ac",
      "2",
      "-b:a",
      "192k",
      outMp3Path,
    ]);

    await verifyAudioFile(outMp3Path);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function synthesizeNarration(
  text: string,
  outMp3Path: string,
  voice: string,
  mode: TtsProviderMode
): Promise<SynthesizeResult> {
  await fs.mkdir(path.dirname(outMp3Path), { recursive: true });

  if (mode === "system") {
    await synthesizeWithSystemSay(text, outMp3Path, voice);
    return { providerUsed: "system" };
  }

  if (mode === "edge") {
    await synthesizeWithEdgeTts(text, outMp3Path, voice);
    return { providerUsed: "edge" };
  }

  // auto mode: try node-edge-tts first, then fall back to macOS say + ffmpeg
  try {
    await synthesizeWithEdgeTts(text, outMp3Path, voice);
    return { providerUsed: "edge" };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.warn(
      `[tts] Edge TTS failed (${reason}); falling back to local macOS 'say' + ffmpeg.`
    );
    await fs.rm(outMp3Path, { force: true }).catch(() => {});
    await synthesizeWithSystemSay(text, outMp3Path, voice);
    return { providerUsed: "system" };
  }
}
