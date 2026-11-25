import { useEffect, useState } from "react";
import {
  useParams,
  useLocation,
  Link
} from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./EbookReader.css";


const getReadableEbookUrl = (url) => {
  if (!url) return "";


  const driveFileMatch = url.match(
    /drive\.google\.com\/file\/d\/([^/]+)/
  );


  if (driveFileMatch) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`;
  }


  const driveOpenMatch = url.match(
    /drive\.google\.com\/open\?id=([^&]+)/
  );


  if (driveOpenMatch) {
    return `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`;
  }


  return url;
};


export default function EbookReader() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();


  const [ebookUrl, setEbookUrl] = useState("");
  const [title, setTitle] = useState("");
  const [readableText, setReadableText] =
    useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);


  const isPremium = user?.isPremium;


  useEffect(() => {
    let active = true;


    const loadEbook = async () => {
      try {
        const stateEbookUrl =
          location.state?.ebookUrl;


        const stateTitle =
          location.state?.title;


        if (stateEbookUrl) {
          setEbookUrl(stateEbookUrl);
          setTitle(stateTitle || "eBook");
          setLoading(false);
          return;
        }


        const { data } = await api.get(
          "/books/my-ebooks"
        );


        const ebooks = Array.isArray(data)
          ? data
          : data?.ebooks || [];


        const book = ebooks.find(
          (item) => item._id === id
        );


        if (!active) return;


        if (!book) {
          setError(
            "This eBook is not available for your account."
          );
          return;
        }


        setEbookUrl(
          getReadableEbookUrl(book.ebookUrl)
        );
        setTitle(book.title || "eBook");
        setReadableText(
          book.readableText ||
            book.description ||
            ""
        );
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message ||
              "eBook could not be loaded."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };


    loadEbook();


    return () => {
      active = false;
    };
  }, [id, location.state]);


  const startVoice = () => {
    if (!readableText) {
      alert(
        "AI voice is not available for this eBook."
      );
      return;
    }


    window.speechSynthesis.cancel();


    const speech =
      new SpeechSynthesisUtterance(readableText);


    speech.lang = "en-US";
    speech.rate = 1;


    speech.onend = () => setIsSpeaking(false);


    setIsSpeaking(true);
    window.speechSynthesis.speak(speech);
  };


  const stopVoice = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };


  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);


  if (loading) {
    return (
      <main className="ebook-reader-page">
        <p>Opening your eBook…</p>
      </main>
    );
  }


  if (error) {
    return (
      <main className="ebook-reader-page">
        <div className="ebook-reader-error">
          <h1>Unable to open eBook</h1>
          <p>{error}</p>


          <Link
            to="/my-ebooks"
            className="ebook-reader-back"
          >
            ← Back to My eBooks
          </Link>
        </div>
      </main>
    );
  }


  return (
    <main className="ebook-reader-page">
      <header className="ebook-reader-header">
        <Link
          to="/my-ebooks"
          className="ebook-reader-back"
        >
          ← BACK TO MY EBOOKS
        </Link>


        <h1>{title}</h1>
      </header>


      {isPremium && (
        <div className="ebook-voice-controls">
          {isSpeaking ? (
            <button
              type="button"
              onClick={stopVoice}
            >
              Stop AI voice
            </button>
          ) : (
            <button
              type="button"
              onClick={startVoice}
            >
              Listen with AI
            </button>
          )}
        </div>
      )}


      <iframe
        src={ebookUrl}
        title={title}
        className="ebook-reader-frame"
        allow="fullscreen"
      />
    </main>
  );
}