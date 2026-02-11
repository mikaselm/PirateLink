interface DataCreditsProps {
  showYarrg?: boolean;
  showMantid?: boolean;
  yarrgLastUpdated?: string | null;
  className?: string;
}

export default function DataCredits({
  showYarrg = false,
  showMantid = false,
  yarrgLastUpdated = null,
  className = "",
}: DataCreditsProps) {
  if (!showYarrg && !showMantid) return null;

  return (
    <div
      className={`bg-transparent rounded-lg p-4 border-t ${className}`}
      style={{
        backgroundColor: "rgba(118, 54, 12, 0.03)",
        borderColor: "rgba(118, 54, 12, 0.2)",
      }}
    >
      <div className="text-xs font-fell space-y-1" style={{ color: "#76360C" }}>
        {showYarrg && (
          <p>
            <strong>Market Data:</strong> Commodity prices provided by{" "}
            <a
              href="https://yarrg.chiark.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:font-bold"
              style={{ color: "#76360C" }}
            >
              YARRG (Yet Another Risk, Reward, and Gain Guide)
            </a>
            {yarrgLastUpdated &&
              ` • Last updated: ${new Date(yarrgLastUpdated).toLocaleString()}`}
          </p>
        )}
        {showMantid && (
          <p>
            <strong>Trophy Images:</strong> Authentic trophy images courtesy of{" "}
            <a
              href="https://mantid.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:font-bold"
              style={{ color: "#76360C" }}
            >
              mantid.org
            </a>
          </p>
        )}
        <p className="text-xs opacity-75">
          This tool is not affiliated with Three Rings Design, Inc. or Puzzle
          Pirates.
        </p>
      </div>
    </div>
  );
}
