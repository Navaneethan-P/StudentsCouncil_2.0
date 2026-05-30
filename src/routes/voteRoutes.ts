import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getActiveCampaigns, castVote, createCampaign } from '../controllers/voteController';

const router = Router();

router.use(authenticateToken);

router.get('/campaigns', getActiveCampaigns);
router.post('/cast', castVote);

// Only Admins and HODs can create voting campaigns
router.post('/campaigns', requireRole(['ADMIN', 'HOD']), createCampaign);

export default router;
