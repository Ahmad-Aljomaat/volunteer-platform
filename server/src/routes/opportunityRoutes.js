const express = require('express');


const router = express.Router();

const {
  createOpportunity,
  getAllOpportunities,
  applyToOpportunity,
  getOpportunityApplicants,
  updateApplicantStatus,
  recordVolunteerHours,
  getVolunteerParticipation,
  downloadCertificate
} = require('../controllers/opportunityController');

const {
  protect,
  authorize
} = require('../middlewares/authMiddleware');

// Public route
router.get('/', getAllOpportunities);

// Organization only
router.post(
  '/',
  protect,
  authorize('organization'),
  createOpportunity
);








router.post(
    '/:id/apply',
    protect,
    authorize('volunteer'),
    applyToOpportunity
  );






  router.get(
    '/:id/applicants',
    protect,
    authorize('organization'),
    getOpportunityApplicants
  );



  router.put(
    '/:opportunityId/applicants/:applicantId',
    protect,
    authorize('organization'),
    updateApplicantStatus
  );




  router.put(
    '/:opportunityId/applicants/:applicantId/hours',
    protect,
    authorize('organization'),
    recordVolunteerHours
  );








  router.get(
    '/my-participations',
    protect,
    authorize('volunteer'),
    getVolunteerParticipation
  );







  router.get(
    '/:opportunityId/certificate',
    protect,
    authorize('volunteer'),
    downloadCertificate
  );










module.exports = router;