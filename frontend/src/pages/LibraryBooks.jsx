import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";
import "./LibraryBooks.css";


export default function LibraryBooks() {
  const { libraryId } = useParams();


  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [ebookRequests, setEbookRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);


  const loadLibraryData = async () => {
    try {
      const booksResponse = await API.get(
        `/books/library/${libraryId}`
      );


      setBooks(
        Array.isArray(booksResponse.data)
          ? booksResponse.data
          : []
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to load books."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }


    try {
      const issueResponse = await API.get("/issues/my");


      setIssues(
        Array.isArray(issueResponse.data)
          ? issueResponse.data
          : []
      );
    } catch {
      setIssues([]);
    }


    try {
      const ebookResponse = await API.get(
        "/books/my-ebooks"
      );


      const ebookList = Array.isArray(ebookResponse.data)
        ? ebookResponse.data
        : ebookResponse.data?.ebooks || [];


      setEbookRequests(ebookList);
    } catch {
      setEbookRequests([]);
    }
  };


  useEffect(() => {
    let ignore = false;


    const loadData = async () => {
      await loadLibraryData();
    };


    loadData();


    return () => {
      ignore = true;
    };
  }, [libraryId]);


  const getIssue = (bookId) =>
    issues.find(
      (issue) =>
        (issue.book?._id || issue.book) === bookId &&
        ["requested", "issued"].includes(issue.status)
    );


  const isEbookApproved = (bookId) =>
    ebookRequests.some((book) => book._id === bookId);


  const requestIssue = async (bookId) => {
    setActionId(bookId);
    setMessage("");
    setMessageType("");


    try {
      const { data } = await API.post("/issues", {
        bookId,
        libraryId
      });


      setMessage(
        data.message || "Issue request sent to admin."
      );
      setMessageType("success");


      const issueResponse = await API.get("/issues/my");
      setIssues(
        Array.isArray(issueResponse.data)
          ? issueResponse.data
          : []
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not send issue request."
      );
      setMessageType("error");
    } finally {
      setActionId(null);
    }
  };


  const requestEbook = async (bookId) => {
    setActionId(bookId);
    setMessage("");
    setMessageType("");


    try {
      const { data } = await API.post(
        `/books/${bookId}/ebook/request`
      );


      setMessage(
        data.message || "eBook request sent to admin."
      );
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not request this eBook."
      );
      setMessageType("error");
    } finally {
      setActionId(null);
    }
  };


  const availableCount = books.filter(
    (book) => !book.isEbook && book.availableCopies > 0
  ).length;


  return (
    <main className="library-books">
      <header className="library-books-hero">
        <div className="library-books-hero-copy">
          <Link
            to="/nearby-libraries"
            className="library-books-back"
          >
            ← BACK TO LIBRARIES
          </Link>


          <p className="library-books-eyebrow">
            LIBRARY COLLECTION
          </p>


          <h1>
            Books on
            <br />
            <em>this shelf.</em>
          </h1>


          <p className="library-books-text">
            Browse the available collection and request your
            next read from this library.
          </p>
        </div>


        <div
          className="library-books-hero-art"
          aria-hidden="true"
        >
          <div className="library-books-ring" />
          <span className="library-books-star">✦</span>


          <div className="library-books-badge">
            <span>THIS LIBRARY</span>
            <strong>
              {loading ? "—" : `${books.length}`}
              <br />
              books
            </strong>
            <small>
              {loading
                ? "LOADING…"
                : `${availableCount} AVAILABLE`}
            </small>
          </div>
        </div>
      </header>


      {message && (
        <p
          className={`library-books-message library-books-message-${messageType}`}
          role={
            messageType === "error" ? "alert" : "status"
          }
        >
          {message}
        </p>
      )}


      <section className="library-books-section">
        <div className="library-books-heading">
          <h2>Available books</h2>
          <span aria-live="polite">
            {loading
              ? "OPENING SHELF…"
              : `${books.length} ${
                  books.length === 1 ? "BOOK" : "BOOKS"
                }`}
          </span>
        </div>


        {loading ? (
          <div className="library-books-empty">
            <span aria-hidden="true">✦</span>
            <h3>Opening this shelf…</h3>
            <p>Loading the library collection.</p>
          </div>
        ) : books.length === 0 ? (
          <div className="library-books-empty">
            <span aria-hidden="true">✧</span>
            <h3>No books available yet.</h3>
            <p>
              This library has not added any books to its
              collection.
            </p>
          </div>
        ) : (
          <div className="library-books-grid">
            {books.map((book) => {
              const bookIssue = getIssue(book._id);
              const isRequested =
                bookIssue?.status === "requested";
              const isIssued =
                bookIssue?.status === "issued";
              const isEbook = Boolean(book.isEbook);
              const isEbookOpen =
                isEbook && isEbookApproved(book._id);
              const isBusy = actionId === book._id;


              return (
                <article
                  className="library-book-card"
                  key={book._id}
                >
                  <div className="library-book-spine">
                    <span className="library-book-line" />
                    <span>
                      {book.category || "GENERAL"}
                    </span>
                  </div>


                  <div className="library-book-body">
                    <h3>{book.title}</h3>
                    <p className="library-book-author">
                      by {book.author}
                    </p>


                    <span
                      className={
                        isEbook
                          ? "library-book-status library-book-status-ok"
                          : book.availableCopies > 0
                          ? "library-book-status library-book-status-ok"
                          : "library-book-status library-book-status-off"
                      }
                    >
                      {isEbook
                        ? "Available online"
                        : book.availableCopies > 0
                        ? `${book.availableCopies} available`
                        : "Out of stock"}
                    </span>
                  </div>


                  <div className="library-book-actions">
                    {isEbook ? (
                      isEbookOpen ? (
                        <button
                          type="button"
                          onClick={() =>
                            (window.location.href = `/ebook/${book._id}`)
                          }
                        >
                          Open
                        </button>
                      ) : isBusy ? (
                        <button type="button" disabled>
                          Sending request…
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            requestEbook(book._id)
                          }
                        >
                          Request eBook
                        </button>
                      )
                    ) : isIssued ? (
                      <button type="button" disabled>
                        Issued ✓
                      </button>
                    ) : isRequested ? (
                      <button type="button" disabled>
                        Request sent
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={
                          book.availableCopies <= 0 ||
                          isBusy
                        }
                        onClick={() =>
                          requestIssue(book._id)
                        }
                      >
                        {isBusy
                          ? "Sending request…"
                          : book.availableCopies > 0
                          ? "Request issue"
                          : "Out of stock"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}