export const requestEbook = async (req, res) => {
  try {
    const book = await Book.findOne({
      _id: req.params.bookId,
      isEbook: true
    });

    if (!book) {
      return res.status(404).json({
        message: "eBook not found."
      });
    }

    const membership = await Membership.findOne({
      user: req.user._id,
      library: book.library,
      status: "active"
    });

    if (!membership) {
      return res.status(403).json({
        message: "Join this library to request its eBook."
      });
    }

    const existingRequest = await EbookRequest.findOne({
      user: req.user._id,
      book: book._id,
      status: { $in: ["pending", "approved"] }
    });

    if (existingRequest) {
      return res.status(400).json({
        message:
          existingRequest.status === "pending"
            ? "eBook request is already pending."
            : "eBook is already approved for you."
      });
    }

    const ebookRequest = await EbookRequest.create({
      user: req.user._id,
      book: book._id,
      library: book.library
    });

    res.status(201).json({
      message: "eBook request sent to admin.",
      request: ebookRequest
    });
  } catch (error) {
    console.error("Request ebook error:", error);

    res.status(500).json({
      message: "Could not request this eBook."
    });
  }
};


export const getEbookRequests = async (req, res) => {
  try {
    const requests = await EbookRequest.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email phone")
      .populate("book", "title author category ebookUrl")
      .populate("library", "name city");

    res.json(requests);
  } catch (error) {
    console.error("Get ebook requests error:", error);

    res.status(500).json({
      message: "Could not load eBook requests."
    });
  }
};


export const approveEbookRequest = async (req, res) => {
  try {
    const ebookRequest = await EbookRequest.findById(
      req.params.id
    );

    if (!ebookRequest) {
      return res.status(404).json({
        message: "eBook request not found."
      });
    }

    if (ebookRequest.status !== "pending") {
      return res.status(400).json({
        message: "This request has already been processed."
      });
    }

    ebookRequest.status = "approved";
    await ebookRequest.save();

    res.json({
      message: "eBook request approved.",
      request: ebookRequest
    });
  } catch (error) {
    console.error("Approve ebook request error:", error);

    res.status(500).json({
      message: "Could not approve eBook request."
    });
  }
};


export const rejectEbookRequest = async (req, res) => {
  try {
    const ebookRequest = await EbookRequest.findById(
      req.params.id
    );

    if (!ebookRequest) {
      return res.status(404).json({
        message: "eBook request not found."
      });
    }

    if (ebookRequest.status !== "pending") {
      return res.status(400).json({
        message: "This request has already been processed."
      });
    }

    ebookRequest.status = "rejected";
    await ebookRequest.save();

    res.json({
      message: "eBook request rejected.",
      request: ebookRequest
    });
  } catch (error) {
    console.error("Reject ebook request error:", error);

    res.status(500).json({
      message: "Could not reject eBook request."
    });
  }
};