import Meeting from "../models/Meeting.js";
import User from "../models/User.js";

// =====================================
// Create Meeting
// =====================================
export const createMeeting = async (req, res) => {
  try {
    const {
      title,
      description,
      meetingDate,
      duration,
    } = req.body;

    // Generate Unique Meeting Code
    const meetingCode =
      "INT-" +
      Math.random().toString(36).substring(2, 8).toUpperCase();

    const meeting = await Meeting.create({
      title,
      description,
      meetingCode,
      host: req.user._id,
      participants: [req.user._id],
      meetingDate,
      duration,
    });

    res.status(201).json({
      success: true,
      message: "Meeting Created Successfully",
      meeting,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================
// Get All Meetings
// =====================================
export const getMeetings = async (req, res) => {

  try {

    const meetings = await Meeting.find()
      .populate("host", "fullName email")
      .populate("participants", "fullName email");

    res.status(200).json({
      success: true,
      count: meetings.length,
      meetings,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================
// Get Meeting By ID
// =====================================
export const getMeetingById = async (req, res) => {

  try {

    const meeting = await Meeting.findById(req.params.id)
      .populate("host", "fullName email")
      .populate("participants", "fullName email");

    if (!meeting) {

      return res.status(404).json({
        success: false,
        message: "Meeting Not Found",
      });

    }

    res.status(200).json({
      success: true,
      meeting,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================
// Update Meeting
// =====================================
export const updateMeeting = async (req, res) => {

  try {

    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {

      return res.status(404).json({
        success: false,
        message: "Meeting Not Found",
      });

    }

    if (
      meeting.host.toString() !== req.user._id.toString()
    ) {

      return res.status(403).json({
        success: false,
        message: "Only Host Can Update Meeting",
      });

    }

    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Meeting Updated Successfully",
      meeting: updatedMeeting,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================
// Delete Meeting
// =====================================
export const deleteMeeting = async (req, res) => {

  try {

    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {

      return res.status(404).json({
        success: false,
        message: "Meeting Not Found",
      });

    }

    if (
      meeting.host.toString() !== req.user._id.toString()
    ) {

      return res.status(403).json({
        success: false,
        message: "Only Host Can Delete Meeting",
      });

    }

    await meeting.deleteOne();

    res.status(200).json({
      success: true,
      message: "Meeting Deleted Successfully",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================
// Join Meeting Using Meeting Code
// =====================================
export const joinMeeting = async (req, res) => {

  try {

    const { meetingCode } = req.body;

    const meeting = await Meeting.findOne({
      meetingCode,
    });

    if (!meeting) {

      return res.status(404).json({
        success: false,
        message: "Invalid Meeting Code",
      });

    }

    const isAlreadyParticipant = meeting.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isAlreadyParticipant) {

      meeting.participants.push(req.user._id);

      await meeting.save();

    }

    res.status(200).json({
      success: true,
      message: "Joined Meeting Successfully",
      meeting,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// Create Instant Meeting
export const createInstantMeeting = async (req, res) => {
  try {
    const { title } = req.body;
    const meetingCode =
      "INT-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const meeting = await Meeting.create({
      title: title || `${req.user.fullName || "User"}'s Collaboration Space`,
      meetingCode,
      host: req.user._id,
      participants: [req.user._id],
      meetingDate: new Date(),
      duration: 60,
      status: "Live",
    });

    res.status(201).json({
      success: true,
      id: meeting._id,
      passcode: "90210",
      meeting,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Schedule Meeting
export const scheduleMeeting = async (req, res) => {
  try {
    const { title, description, date, startTime, duration } = req.body;
    const meetingCode =
      "INT-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    let parsedDate = new Date(`${date} ${startTime}`);
    if (isNaN(parsedDate.getTime())) {
      parsedDate = new Date(date);
    }

    const meeting = await Meeting.create({
      title,
      description,
      meetingCode,
      host: req.user._id,
      participants: [req.user._id],
      meetingDate: parsedDate,
      duration: duration || 30,
      status: "Scheduled",
    });

    res.status(201).json({
      success: true,
      meeting: {
        id: meeting._id,
        title: meeting.title,
        description: meeting.description,
        meetingCode: meeting.meetingCode,
        meetingDate: meeting.meetingDate,
        duration: meeting.duration,
        status: meeting.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// AI Assistant
export const aiAssistant = async (req, res) => {
  try {
    const { question } = req.body;
    let answer = "Based on the discussion, the team is aligned on the current timeline and next steps.";

    if (
      question.toLowerCase().includes("summarize") ||
      question.toLowerCase().includes("summary")
    ) {
      answer =
        "Here is a quick summary of the session:\n1. Project discussion completed on schedule.\n2. Tech stack finalized using MERN with socket-based WebRTC signaling.\n3. Frontend styling checked and Tailwind overrides validated.";
    } else if (
      question.toLowerCase().includes("action") ||
      question.toLowerCase().includes("task")
    ) {
      answer =
        "Here are the extracted action items:\n- Review and merge git branches (Assigned to Sushant)\n- Run local build validations (Assigned to Mayuresh)";
    }

    res.status(200).json({
      success: true,
      answer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
