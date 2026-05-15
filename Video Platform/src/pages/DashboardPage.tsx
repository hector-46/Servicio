import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  saveVideoData,
  getUserVideos,
  deleteVideo,
} from "../services/videos";

import {
  saveVideoLocally,
  getLocalVideo,
  deleteLocalVideo,
} from "../services/localVideos";

import { saveClipData } from "../services/clips";

import Groq from "groq-sdk";

import VideoCard from "../components/VideoCard";
import VideoModal from "../components/VideoModal";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

function DashboardPage() {
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(
    null
  );

  const [preview, setPreview] =
    useState("");

  const [duration, setDuration] =
    useState(0);

  const [startTime, setStartTime] =
    useState(0);

  const [endTime, setEndTime] =
    useState(0);

  const [clipUrl, setClipUrl] =
    useState("");

  const [clipName, setClipName] =
    useState("");

  const [
    clipDescription,
    setClipDescription,
  ] = useState("");

  const [aiResult, setAiResult] =
    useState("");

  const [isAnalyzing, setIsAnalyzing] =
    useState(false);

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const [videos, setVideos] = useState<any[]>(
    []
  );

  const [selectedVideo, setSelectedVideo] =
    useState("");

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const handleLogout = async () => {
    await signOut(auth);

    navigate("/");
  };

  const handleVideoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files) {
      const selectedFile =
        e.target.files[0];

      // VALIDACIONES

      if (
        !selectedFile.type.startsWith(
          "video/"
        )
      ) {
        alert(
          "Solo se permiten archivos de video"
        );

        return;
      }

      if (
        selectedFile.size >
        100 * 1024 * 1024
      ) {
        alert(
          "El tamaño máximo permitido es 100MB"
        );

        return;
      }

      setFile(selectedFile);

      const videoURL =
        URL.createObjectURL(selectedFile);

      setPreview(videoURL);

      const video =
        document.createElement("video");

      video.src = videoURL;

      video.onloadedmetadata = () => {
        setDuration(video.duration);

        setEndTime(video.duration);
      };
    }
  };

  const handleSaveVideo = async () => {
    if (!file || !auth.currentUser) return;

    const videoId =
      crypto.randomUUID();

    await saveVideoLocally(
      videoId,
      file
    );

    await saveVideoData(
      auth.currentUser.uid,
      file.name,
      file.size,
      videoId
    );

    setFile(null);

    setPreview("");

    loadVideos();

    alert("Video guardado!");
  };

  const loadVideos = async () => {
    if (!auth.currentUser) return;

    const data = await getUserVideos(
      auth.currentUser.uid
    );

    const updatedVideos =
      await Promise.all(
        data.map(async (video: any) => {
          const localFile =
            await getLocalVideo(
              video.url
            );

          if (!localFile) {
            return null;
          }

          return {
            ...video,
            localUrl:
              URL.createObjectURL(
                localFile
              ),
          };
        })
      );

    setVideos(
      updatedVideos.filter(Boolean)
    );
  };

  const openVideo = async (
    videoId: string
  ) => {
    const file =
      await getLocalVideo(videoId);

    if (!file) {
      alert(
        "Video no encontrado localmente"
      );

      return;
    }

    const url =
      URL.createObjectURL(file);

    setSelectedVideo(url);

    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);

    setSelectedVideo("");
  };

  const handleDeleteVideo = async (
    videoId: string
  ) => {
    await deleteVideo(videoId);

    await deleteLocalVideo(videoId);

    loadVideos();
  };

  const handleGenerateClip = async () => {
    if (!clipName.trim()) {
      alert(
        "El nombre del clip es obligatorio"
      );

      return;
    }

    if (startTime >= endTime) {
      alert(
        "El tiempo final debe ser mayor al inicial"
      );

      return;
    }

    if (!videoRef.current) return;

    const video = videoRef.current;

    const stream =
      (video as any).captureStream();

    const mediaRecorder =
      new MediaRecorder(stream);

    const chunks: Blob[] = [];

    mediaRecorder.ondataavailable = (
      event
    ) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(chunks, {
        type: "video/webm",
      });

      const url =
        URL.createObjectURL(blob);

      if (auth.currentUser) {
        await saveClipData(
          auth.currentUser.uid,
          clipName,
          clipDescription,
          startTime,
          endTime
        );
      }

      setClipUrl(url);
    };

    video.currentTime = startTime;

    mediaRecorder.start();

    video.play();

    const clipDuration =
      (endTime - startTime) * 1000;

    setTimeout(() => {
      video.pause();

      mediaRecorder.stop();
    }, clipDuration);
  };

  // IA CON GROQ GRATIS

  const handleAnalyzeAI = async () => {
    try {
      setIsAnalyzing(true);

      setAiResult("");

      const completion =
        await groq.chat.completions.create({
          messages: [
            {
              role: "user",
              content: `
Analiza este clip de video.

Nombre:
${clipName}

Descripción:
${clipDescription}

Responde SOLO en español.

Incluye:
- Qué tan atractivo parece el clip
- Recomendaciones
- Cómo mejorar engagement
- Ideas para TikTok/Reels
`,
            },
          ],

          // MODELO NUEVO GRATIS
          model:
            "llama-3.3-70b-versatile",
        });

      const text =
        completion.choices[0]?.message
          ?.content ||
        "No se pudo analizar el clip.";

      setAiResult(text);
    } catch (error) {
      console.error(error);

      setAiResult(
        "Error al analizar el clip con IA."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold">
          Dashboard
        </h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 px-5 py-2 rounded-lg"
        >
          Logout
        </button>
      </div>

      <div className="mt-10 flex flex-col gap-5 max-w-xl">
        <input
          type="file"
          accept="video/*"
          onChange={handleVideoChange}
          className="text-white"
        />

        {file && (
          <div className="bg-zinc-900 p-5 rounded-xl">
            <p>
              <strong>Name:</strong>{" "}
              {file.name}
            </p>

            <p>
              <strong>Size:</strong>{" "}
              {(
                file.size /
                1024 /
                1024
              ).toFixed(2)}{" "}
              MB
            </p>

            <p>
              <strong>Duration:</strong>{" "}
              {duration.toFixed(2)}s
            </p>

            <video
              ref={videoRef}
              controls
              className="mt-5 rounded-xl"
              width="100%"
              src={preview}
              onTimeUpdate={() => {
                if (
                  videoRef.current &&
                  videoRef.current
                    .currentTime >= endTime
                ) {
                  videoRef.current.pause();
                }
              }}
            />

            {/* TIMELINE */}

            <div className="mt-6">
              <div className="relative h-6 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="absolute top-0 h-full bg-blue-500"
                  style={{
                    left: `${
                      (startTime / duration) *
                      100
                    }%`,
                    width: `${
                      ((endTime -
                        startTime) /
                        duration) *
                      100
                    }%`,
                  }}
                />

                <div
                  className="absolute top-0 h-full w-1 bg-white"
                  style={{
                    left: `${
                      (startTime / duration) *
                      100
                    }%`,
                  }}
                />

                <div
                  className="absolute top-0 h-full w-1 bg-red-500"
                  style={{
                    left: `${
                      (endTime / duration) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <p>
                  Start Time:{" "}
                  {startTime}s
                </p>

                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={1}
                  value={startTime}
                  onChange={(e) =>
                    setStartTime(
                      Number(
                        e.target.value
                      )
                    )
                  }
                  className="w-full"
                />
              </div>

              <div>
                <p>
                  End Time: {endTime}s
                </p>

                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={1}
                  value={endTime}
                  onChange={(e) =>
                    setEndTime(
                      Number(
                        e.target.value
                      )
                    )
                  }
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Nombre del clip"
                  value={clipName}
                  onChange={(e) =>
                    setClipName(
                      e.target.value
                    )
                  }
                  className="bg-zinc-800 p-3 rounded-lg"
                />

                <textarea
                  placeholder="Descripción del clip"
                  value={clipDescription}
                  onChange={(e) =>
                    setClipDescription(
                      e.target.value
                    )
                  }
                  className="bg-zinc-800 p-3 rounded-lg h-24 resize-none"
                />
              </div>

              <button
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime =
                      startTime;

                    videoRef.current.play();
                  }
                }}
                className="bg-blue-600 px-5 py-2 rounded-lg"
              >
                Preview Clip
              </button>

              <button
                onClick={handleGenerateClip}
                className="bg-purple-600 px-5 py-2 rounded-lg"
              >
                Generate Clip
              </button>

              <button
                onClick={handleAnalyzeAI}
                disabled={isAnalyzing}
                className="bg-yellow-500 text-black px-5 py-2 rounded-lg"
              >
                {isAnalyzing
                  ? "Analizando..."
                  : "Analizar con IA"}
              </button>
            </div>

            <button
              onClick={handleSaveVideo}
              className="mt-5 bg-green-600 px-5 py-2 rounded-lg"
            >
              Save Video
            </button>

            {clipUrl && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold mb-4">
                  Clip Generado
                </h2>

                <p className="mb-2">
                  <strong>Name:</strong>{" "}
                  {clipName}
                </p>

                <p className="mb-4 text-zinc-400">
                  {clipDescription}
                </p>

                <video
                  controls
                  src={clipUrl}
                  className="rounded-xl"
                  width="100%"
                />

                <a
                  href={clipUrl}
                  download="clip.webm"
                  className="block mt-4 bg-green-600 px-5 py-2 rounded-lg text-center"
                >
                  Descargar Clip
                </a>
              </div>
            )}

            {/* RESULTADO IA */}

            {aiResult && (
              <div className="mt-8 bg-zinc-800 p-5 rounded-xl">
                <h2 className="text-xl font-bold mb-3">
                  Resultado IA
                </h2>

                <pre className="whitespace-pre-wrap text-zinc-300">
                  {aiResult}
                </pre>

                <p className="text-xs text-zinc-500 mt-4">
                  El contenido generado por IA
                  puede contener errores o
                  imprecisiones.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-5">
          Mis Videos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              id={video.id}
              name={video.name}
              size={video.size}
              onClick={() =>
                openVideo(video.url)
              }
              onDelete={
                handleDeleteVideo
              }
            />
          ))}
        </div>
      </div>

      {isModalOpen && (
        <VideoModal
          videoUrl={selectedVideo}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default DashboardPage;