import YouTube from "react-youtube";
import "./BraintrotVideo.css";

const BraintrotVideo = () => {
  // You can replace this with any "braintrot" YouTube video ID
  const videoId = "SIeeDcnu9Ck";

  const opts = {
    height: "100%",
    width: "100%",
    playerVars: {
      autoplay: 1, // Autoplay the video
      mute: 1, // Start muted to allow autoplay in most browsers
      loop: 1,
      playlist: videoId, // Required for loop to work
      controls: 1, // Show player controls
    },
  };

  return (
    <div className="video-container">
      <YouTube videoId={videoId} opts={opts} />
    </div>
  );
};

export default BraintrotVideo;