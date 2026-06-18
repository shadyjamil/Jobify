using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Network.DTOs;

namespace Jobify.Application.Features.Network.Queries;

public class GetPendingRequestsQueryHandler : IRequestHandler<GetPendingRequestsQuery, List<ConnectionRequestDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetPendingRequestsQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<ConnectionRequestDto>> Handle(GetPendingRequestsQuery request, CancellationToken cancellationToken)
    {
        // نجيب طلبات الاتصال المعلقة للطرف التاني
        var pendingRequests = await _unitOfWork.Connections.FindAsync(c =>
            c.ConnectedToId == request.UserId &&
            c.ConnectedToType == request.UserType &&
            c.Status == ConnectionStatus.Pending);

        return pendingRequests.Select(c => new ConnectionRequestDto
        {
            Id = c.Id,
            JobSeekerId = c.JobSeekerId,
            ConnectedToId = c.ConnectedToId,
            ConnectedToType = c.ConnectedToType,
            Status = c.Status.ToString(),
            CreatedAt = c.CreatedAt
        }).ToList();
    }
}