import express from 'express';
import multer from 'multer';
import path from 'path';
import {
    createDonation,
    getDonations,
    updateDonationStatus,
    getMyDonations,
    getAvailableDonations,
    acceptDonation,
    getAvailableTasks,
    acceptTask,
    cancelVolunteerAssignment,
    getVolunteerStats,
    getLeaderboard,
    assignVolunteerToDonation,
    getReceiverReports,
    getVolunteerReports
} from '../controllers/donationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// ... existing multer config ...
// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only images (JPEG, PNG, WebP) are allowed.'));
    },
});

const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'File too large' : 'Upload error' });
    }
    if (err) {
        return res.status(400).json({ message: err.message || 'Invalid file' });
    }
    next();
};

router.route('/')
    .get(getDonations)
    .post(protect, authorize('donor'), upload.single('image'), handleUploadError, createDonation);

router.route('/available')
    .get(protect, authorize('receiver'), getAvailableDonations);

router.route('/tasks')
    .get(protect, authorize('volunteer'), getAvailableTasks);

router.route('/rewards')
    .get(protect, authorize('volunteer'), getVolunteerStats);

router.route('/leaderboard')
    .get(protect, authorize('volunteer'), getLeaderboard);

router.route('/my')
    .get(protect, getMyDonations);

router.route('/receiver-reports')
    .get(protect, authorize('receiver'), getReceiverReports);

router.route('/volunteer-reports')
    .get(protect, authorize('volunteer'), getVolunteerReports);

router.route('/:id/accept')
    .put(protect, authorize('receiver'), acceptDonation);

router.route('/:id/assign-volunteer')
    .put(protect, authorize('admin'), assignVolunteerToDonation);

router.route('/:id/pickup')
    .put(protect, authorize('volunteer'), acceptTask);

router.route('/:id/cancel-pickup')
    .put(protect, authorize('volunteer'), cancelVolunteerAssignment);

router.route('/:id')
    .put(protect, updateDonationStatus);

export default router;
