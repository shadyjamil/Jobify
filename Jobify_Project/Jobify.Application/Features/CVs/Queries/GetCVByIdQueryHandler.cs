using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.CVs.DTOs; // ← ضيف ده

namespace Jobify.Application.Features.CVs.Queries;

public class GetCVByIdQueryHandler : IRequestHandler<GetCVByIdQuery, CVDto?> // ← CVDto هنا
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCVByIdQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<CVDto?> Handle(GetCVByIdQuery request, CancellationToken cancellationToken)
    {
        var cv = await _unitOfWork.CVs.GetByIdAsync(request.CVId);

        if (cv == null || cv.JobSeekerId != request.JobSeekerId)
            return null;

        // تحويل CV إلى CVDto
        return new CVDto
        {
            Id = cv.Id,
            Title = cv.Title,
            CreatedAt = cv.CreatedAt,
            UpdatedAt = cv.UpdatedAt,
            Skills = cv.Skills.Select(s => new SkillDto
            {
                Id = s.Id,
                Name = s.Name
            }).ToList(),
            Experiences = cv.Experiences.Select(e => new ExperienceDto
            {
                Id = e.Id,
                JobTitle = e.JobTitle,
                CompanyName = e.CompanyName,
                StartDate = e.StartDate,
                EndDate = e.EndDate,
                Description = e.Description
            }).ToList(),
            Certificates = cv.Certificates.Select(c => new CertificateDto
            {
                Id = c.Id,
                Name = c.Name,
                Issuer = c.Issuer,
                IssueDate = c.IssueDate,
                CredentialUrl = c.CredentialUrl
            }).ToList()
        };
    }
}