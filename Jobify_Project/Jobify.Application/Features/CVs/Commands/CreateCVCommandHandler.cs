using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.CVs.Commands;

public class CreateCVCommandHandler : IRequestHandler<CreateCVCommand, int>
{
    private readonly IUnitOfWork _unitOfWork;

    public CreateCVCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<int> Handle(CreateCVCommand request, CancellationToken cancellationToken)
    {
        // 1- ننشئ الـ CV
        var cv = new CV
        {
            JobSeekerId = request.JobSeekerId,
            Title = request.Title,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.CVs.AddAsync(cv);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // 2- نضيف المهارات
        foreach (var skillName in request.Skills)
        {
            var skill = new Skill
            {
                Name = skillName,
                CVId = cv.Id,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Skills.AddAsync(skill);
        }

        // 3- نضيف الخبرات
        foreach (var expDto in request.Experiences)
        {
            var experience = new Experience
            {
                JobTitle = expDto.JobTitle,
                CompanyName = expDto.CompanyName,
                StartDate = expDto.StartDate,
                EndDate = expDto.EndDate,
                Description = expDto.Description,
                CVId = cv.Id,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Experiences.AddAsync(experience);
        }

        // 4- نضيف الشهادات
        foreach (var certDto in request.Certificates)
        {
            var certificate = new Certificate
            {
                Name = certDto.Name,
                Issuer = certDto.Issuer,
                IssueDate = certDto.IssueDate,
                CredentialUrl = certDto.CredentialUrl,
                CVId = cv.Id,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Certificates.AddAsync(certificate);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return cv.Id;
    }
}