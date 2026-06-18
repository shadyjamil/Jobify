using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Network.DTOs;

namespace Jobify.Application.Features.Network.Queries;

public class GetUserConnectionsQueryHandler : IRequestHandler<GetUserConnectionsQuery, List<ConnectionDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetUserConnectionsQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<ConnectionDto>> Handle(GetUserConnectionsQuery request, CancellationToken cancellationToken)
    {
        // نجيب كل الاتصالات المقبولة للطرف ده
        var connections = await _unitOfWork.Connections.FindAsync(c =>
            (c.JobSeekerId == request.UserId || c.ConnectedToId == request.UserId) &&
            c.Status == ConnectionStatus.Accepted);

        return connections.Select(c => new ConnectionDto
        {
            Id = c.Id,
            ConnectedToId = c.ConnectedToId,
            ConnectedToType = c.ConnectedToType,
            Status = c.Status.ToString(),
            ConnectedAt = c.UpdatedAt ?? c.CreatedAt
        }).ToList();
    }
}