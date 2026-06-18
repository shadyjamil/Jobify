using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.CVs.DTOs;

namespace Jobify.Application.Features.CVs.Queries;

public class GetUserCVsQueryHandler : IRequestHandler<GetUserCVsQuery, List<CVDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetUserCVsQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<CVDto>> Handle(GetUserCVsQuery request, CancellationToken cancellationToken)
    {
        // مؤقتاً هنرجع empty list
        return new List<CVDto>();

        // الكود الأصلي هيكون:
        // var jobSeeker = (await _unitOfWork.JobSeekers.FindAsync(js => js.UserId == request.UserId)).FirstOrDefault();
        // if (jobSeeker == null) return new List<CVDto>();
        // 
        // var cvs = await _unitOfWork.CVs.GetCVsByJobSeekerIdAsync(jobSeeker.Id);
        // return cvs.Select(cv => new CVDto
        // {
        //     Id = cv.Id,
        //     Title = cv.Title,
        //     CreatedAt = cv.CreatedAt,
        //     UpdatedAt = cv.UpdatedAt
        // }).ToList();
    }
}