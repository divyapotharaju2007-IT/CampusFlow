import Club from "../models/Club.js";
import Student from "../models/Student.js";
import Notification from "../models/Notification.js";
// GET ALL CLUBS
export const getClubs = async (req, res) => {
  try {
    const clubs = await Club.find().sort({ createdAt: -1 });

    const formattedClubs = clubs.map((club) => ({
      ...club.toObject(),
      members: club.members.length,
      isMember: club.members.some(
        (memberId) => memberId.toString() === req.user.id
      )
    }));

    res.status(200).json({
      count: formattedClubs.length,
      clubs: formattedClubs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE CLUB
export const getClubById = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.status(200).json({
      club: {
        ...club.toObject(),
        members: club.members.length,
        isMember: club.members.some(
          (memberId) => memberId.toString() === req.user.id
        )
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// CREATE CLUB

export const createClub = async (req, res) => {
  try {
    const {
      name,
      category,
      coordinator,
      email,
      description,
      active
    } = req.body;

    if (!name || !category || !coordinator || !email) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    const club = await Club.create({
      name,
      category,
      coordinator,
      email,
      description,
      active
    });

    try {
      const students = await Student.find({
        role: "student"
      }).select("_id");

      const notifications = students.map(student => ({
        student: student._id,
        title: "New Campus Club",
        message: `${club.name} has been added to campus clubs. Explore and join!`,
        category: "Clubs",
        unread: true
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    } catch (notificationError) {
      console.error("Club notification error:", notificationError.message);
    }

    res.status(201).json({
      message: "Club created successfully",
      club
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// UPDATE CLUB
export const updateClub = async (req, res) => {
  try {
    const { name, category, coordinator, email, description, active } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (coordinator !== undefined) updates.coordinator = coordinator;
    if (email !== undefined) updates.email = email;
    if (description !== undefined) updates.description = description;
    if (active !== undefined) updates.active = active;

    const club = await Club.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!club) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.status(200).json({
      message: "Club updated successfully",
      club
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE CLUB
export const deleteClub = async (req, res) => {
  try {
    const club = await Club.findByIdAndDelete(req.params.id);

    if (!club) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.status(200).json({
      message: "Club deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// JOIN CLUB
export const joinClub = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    if (!club.active) {
      return res.status(400).json({
        message: "This club is currently inactive"
      });
    }

    const alreadyJoined = club.members.some(
      (memberId) => memberId.toString() === req.user.id
    );

    if (alreadyJoined) {
      return res.status(409).json({
        message: "You have already joined this club"
      });
    }

    const updatedClub = await Club.findOneAndUpdate(
      {
        _id: req.params.id,
        active: true,
        members: { $ne: req.user.id }
      },
      {
        $addToSet: { members: req.user.id }
      },
      {
        returnDocument: "after"
      }
    );

    if (!updatedClub) {
      return res.status(409).json({
        message: "Unable to join this club. Please try again."
      });
    }

    res.status(200).json({
      message: "You joined the club successfully",
      members: updatedClub.members.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LEAVE CLUB
export const leaveClub = async (req, res) => {
  try {
    const updatedClub = await Club.findByIdAndUpdate(
      req.params.id,
      {
        $pull: { members: req.user.id }
      },
      {
        returnDocument: "after"
      }
    );

    if (!updatedClub) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.status(200).json({
      message: "You left the club successfully",
      members: updatedClub.members.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
