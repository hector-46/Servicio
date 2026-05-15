interface Props {
  id: string;
  name: string;
  size: number;
  onClick: () => void;
  onDelete: (id: string) => void;
}

function VideoCard({
  id,
  name,
  size,
  onClick,
  onDelete,
}: Props) {
  return (
    <div className="bg-zinc-900 rounded-2xl p-5 hover:bg-zinc-800 transition">
      <div
        onClick={onClick}
        className="aspect-video bg-black rounded-xl flex items-center justify-center cursor-pointer"
      >
        <p className="text-zinc-500">
          ▶ Click to Open Video
        </p>
      </div>

      <div className="mt-4">
        <h3 className="text-lg font-semibold truncate">
          {name}
        </h3>

        <p className="text-zinc-400 text-sm mt-1">
          {(size / 1024 / 1024).toFixed(2)} MB
        </p>

        <button
          onClick={() => onDelete(id)}
          className="mt-4 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg w-full"
        >
          Delete Video
        </button>
      </div>
    </div>
  );
}

export default VideoCard;