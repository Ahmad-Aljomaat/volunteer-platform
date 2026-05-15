const Opportunity = require('../models/Opportunity');
const generateCertificate = require('../utils/generateCertificate');

const createOpportunity = async (req, res) => {

  try {

    const {
      title,
      description,
      category,
      location,
      date,
      requiredVolunteers,
      skillsRequired
    } = req.body;

    const opportunity = await Opportunity.create({

      title,
      description,
      category,
      location,
      date,
      requiredVolunteers,
      skillsRequired,

      organization: req.user.id
    });

    res.status(201).json({
      message: 'Opportunity created successfully',
      opportunity
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });
  }
};

const getAllOpportunities = async (req, res) => {

  try {

    const opportunities = await Opportunity.find()
      .populate('organization', 'name email');

    res.status(200).json({
      opportunities
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });
  }
};











const applyToOpportunity = async (req, res) => {

    try {
  
      const opportunity = await Opportunity.findById(
        req.params.id
      );
  
      if (!opportunity) {
        return res.status(404).json({
          message: 'Opportunity not found'
        });
      }
  
      // Check if opportunity closed
      if (opportunity.status === 'closed') {
  
        return res.status(400).json({
          message: 'Opportunity is closed'
        });
      }
  
      // Check duplicate application
      const alreadyApplied =
       opportunity.applicants.find(
       applicant =>
      applicant.volunteer.toString()
      === req.user.id
  );
  // const alreadyApplied = opportunity.applicants.find(function(applicant) {
  //   // تحويل volunteer إلى نص للمقارنة
  //   const volunteerId = applicant.volunteer.toString();
  //   const userId = req.user.id;
    
  //   // مقارنة إذا كانا متساويين
  //   if (volunteerId === userId) {
  //     return true;  // ابحث عن هذا العنصر
  //   }
  //   return false;   // ليس هذا العنصر
  // });





      if (alreadyApplied) {
  
        return res.status(400).json({
          message: 'You already applied'
        });
      }
  
      // Add applicant
      opportunity.applicants.push({volunteer: req.user.id});
  
      await opportunity.save();
  
      res.status(200).json({
        message: 'Applied successfully'
      });
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };






























  const getOpportunityApplicants = async (req, res) => {

    try {
  
      const opportunity = await Opportunity.findById(
        req.params.id
      )
        .populate(
          'applicants.volunteer',
          'name email skills'
        )
        .populate(
          'organization',
          'name email'
        );
  
      if (!opportunity) {
  
        return res.status(404).json({
          message: 'Opportunity not found'
        });
      }
  
      // Check ownership
      if ( opportunity.organization._id.toString()!== req.user.id) {
  
        return res.status(403).json({
          message: 'Access denied'
        });
      }
  
      res.status(200).json({
        applicants: opportunity.applicants
      });
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };











  const updateApplicantStatus = async (req, res) => {

    try {
  
      const { status } = req.body;
  
      const opportunity = await Opportunity.findById(
        req.params.opportunityId
      );
  
      if (!opportunity) {
  
        return res.status(404).json({
          message: 'Opportunity not found'
        });
      }
  
      // Check ownership
      if (
        opportunity.organization.toString()
        !== req.user.id
      ) {
  
        return res.status(403).json({
          message: 'Access denied'
        });
      }
  
      // Find applicant
      const applicant = opportunity.applicants.find(
        applicant =>
          applicant._id.toString()
          === req.params.applicantId
      );
  
      if (!applicant) {
  
        return res.status(404).json({
          message: 'Applicant not found'
        });
      }
  
      // Update status
      applicant.status = status;
  
      await opportunity.save();
  
      res.status(200).json({
        message: `Applicant ${status} successfully`
      });
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };

















  const recordVolunteerHours = async (req, res) => {

    try {
  
      const { hours } = req.body;
  
      const opportunity = await Opportunity.findById(
        req.params.opportunityId
      );
  
      if (!opportunity) {
  
        return res.status(404).json({
          message: 'Opportunity not found'
        });
      }
  
      // Ownership check
      if (
        opportunity.organization.toString()
        !== req.user.id
      ) {
  
        return res.status(403).json({
          message: 'Access denied'
        });
      }
  
      // Find applicant
      const applicant = opportunity.applicants.find(
        applicant =>
          applicant._id.toString()
          === req.params.applicantId
      );
  
      if (!applicant) {
  
        return res.status(404).json({
          message: 'Applicant not found'
        });
      }
  
      // Must be accepted first
      if (applicant.status !== 'accepted') {
  
        return res.status(400).json({
          message: 'Volunteer not accepted yet'
        });
      }
  
      // Record hours
      applicant.volunteerHours = hours;
  
      applicant.attendanceConfirmed = true;
  
      await opportunity.save();
  
      res.status(200).json({
        message: 'Volunteer hours recorded successfully'
      });
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };


















  const getVolunteerParticipation = async (req, res) => {

    try {
  
      // Find opportunities where volunteer participated
      const opportunities = await Opportunity.find({
        'applicants.volunteer': req.user.id
      })
        .populate(
          'organization',
          'name email'
        );
  
      let totalHours = 0;
  
      const participations = [];
  
      opportunities.forEach(opportunity => {
  
        const applicant =
          opportunity.applicants.find(
            applicant =>
              applicant.volunteer.toString()
              === req.user.id
          );
  
        if (applicant) {
  
          totalHours += applicant.volunteerHours;
  
          participations.push({
  
            opportunityId: opportunity._id,
  
            title: opportunity.title,
  
            category: opportunity.category,
  
            location: opportunity.location,
  
            date: opportunity.date,
  
            status: applicant.status,
  
            volunteerHours:
              applicant.volunteerHours,
  
            attendanceConfirmed:
              applicant.attendanceConfirmed,
  
            organization:
              opportunity.organization
          });
        }
      });
  
      res.status(200).json({
        totalHours,
        participations
      });
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };



  // هذي الطريقة تخلي قاعدة البيانات تحسب لك كل شيء مرة وحدة، بدل ما تجيب البيانات وتحسبها في الكود:
  // const getVolunteerParticipation = async (req, res) => {
  //   try {
  //     const result = await Opportunity.aggregate([
  //       // 1. فلترة: جيب فقط الفرص اللي فيها هذا المتطوع
  //       {
  //         $match: {
  //           'applicants.volunteer': req.user.id
  //         }
  //       },
        
  //       // 2. فك المصفوفة عشان نقدر نتعامل مع كل متقدم لوحده
  //       {
  //         $unwind: '$applicants'
  //       },
        
  //       // 3. فلترة: خذ فقط سجل هذا المتطوع
  //       {
  //         $match: {
  //           'applicants.volunteer': req.user.id
  //         }
  //       },
        
  //       // 4. جلب بيانات المنظمة
  //       {
  //         $lookup: {
  //           from: 'users',
  //           localField: 'organization',
  //           foreignField: '_id',
  //           as: 'organizationData'
  //         }
  //       },
        
  //       // 5. تجميع النتائج وحساب المجاميع
  //       {
  //         $group: {
  //           _id: null,
  //           totalHours: { $sum: '$applicants.volunteerHours' },
  //           participations: {
  //             $push: {
  //               opportunityId: '$_id',
  //               title: '$title',
  //               category: '$category',
  //               location: '$location',
  //               date: '$date',
  //               status: '$applicants.status',
  //               volunteerHours: '$applicants.volunteerHours',
  //               attendanceConfirmed: '$applicants.attendanceConfirmed',
  //               organization: { $arrayElemAt: ['$organizationData', 0] }
  //             }
  //           }
  //         }
  //       }
  //     ]);
      
  //     // إذا مافيه نتائج، رد بقيم فارغة
  //     if (result.length === 0) {
  //       return res.status(200).json({
  //         totalHours: 0,
  //         participations: []
  //       });
  //     }
      
  //     res.status(200).json(result[0]);
      
  //   } catch (error) {
  //     res.status(500).json({ message: error.message });
  //   }
  // };  // https://chat.deepseek.com/share/hupgnsque8o9tbi3zn











  const downloadCertificate = async (req, res) => {

    try {
  
      const opportunity = await Opportunity.findById(
        req.params.opportunityId
      )
        .populate(
          'organization',
          'name'
        )
        .populate(
          'applicants.volunteer',
          'name email'
        );
  
      if (!opportunity) {
  
        return res.status(404).json({
          message: 'Opportunity not found'
        });
      }
  
      // Find volunteer participation
      const applicant =
        opportunity.applicants.find(
          applicant =>
            applicant.volunteer._id.toString()
            === req.user.id
        );
  
      if (!applicant) {
  
        return res.status(404).json({
          message: 'Participation not found'
        });
      }
  
      // Must confirm attendance
      if (!applicant.attendanceConfirmed) {
  
        return res.status(400).json({
          message:
            'Certificate not available yet'
        });
      }
  
      // Generate PDF
      generateCertificate(
  
        res,
  
        applicant.volunteer.name,
  
        opportunity.title,
  
        opportunity.organization.name,
  
        applicant.volunteerHours
      );
  
    } catch (error) {
  
      res.status(500).json({
        message: error.message
      });
    }
  };










  












  









  module.exports = {
    createOpportunity,
    getAllOpportunities,
    applyToOpportunity,
    getOpportunityApplicants,
    updateApplicantStatus,
    recordVolunteerHours,
    getVolunteerParticipation,
    downloadCertificate
  };