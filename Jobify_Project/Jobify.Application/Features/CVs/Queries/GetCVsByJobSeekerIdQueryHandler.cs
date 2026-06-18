using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.CVs.DTOs;

namespace Jobify.Application.Features.CVs.Queries;

public class GetCVsByJobSeekerIdQueryHandler : IRequestHandler<GetCVsByJobSeekerIdQuery, List<CVDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCVsByJobSeekerIdQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<CVDto>> Handle(GetCVsByJobSeekerIdQuery request, CancellationToken cancellationToken)
    {
        // مؤقتاً هنرجع empty list لحد ما نوصل للـ Infrastructure
        return new List<CVDto>();

        // الكود الأصلي هيكون:
        // var cvs = await _unitOfWork.CVs.GetCVsByJobSeekerIdAsync(request.JobSeekerId);
        // return cvs.Select(cv => new CVDto
        // {
        //     Id = cv.Id,
        //     Title = cv.Title,
        //     CreatedAt = cv.CreatedAt,
        //     UpdatedAt = cv.UpdatedAt
        // }).ToList();
    }
}