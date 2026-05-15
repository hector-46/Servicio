interface Props {
  videoUrl: string;
  onClose: () => void;
}

function VideoModal({
  videoUrl,
  onClose,
}: Props) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-zinc-900 p-5 rounded-2xl relative w-[800px] max-w-[95%]">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 bg-red-600 w-10 h-10 rounded-full"
        >
          X
        </button>

        <video
          controls
          autoPlay
          className="w-full rounded-xl"
          src={videoUrl}
        />
      </div>
    </div>
  );
}

export default VideoModal;