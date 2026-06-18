using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Jobify.Application.Features.Network.Commands;
using Jobify.Application.Features.Network.Queries;
using Jobify.Application.Features.Network.DTOs;

namespace Jobify_Project.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class NetworkController : ControllerBase
{
    private readonly IMediator _mediator;

    public NetworkController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("send-request")]
    public async Task<ActionResult<int>> SendConnectionRequest(SendConnectionRequestCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPut("accept/{id}")]
    public async Task<ActionResult<bool>> AcceptConnection(int id, [FromQuery] int jobSeekerId)
    {
        var command = new AcceptConnectionCommand { ConnectionId = id, JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPut("reject/{id}")]
    public async Task<ActionResult<bool>> RejectConnection(int id, [FromQuery] int jobSeekerId)
    {
        var command = new RejectConnectionCommand { ConnectionId = id, JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpGet("pending")]
    public async Task<ActionResult<List<ConnectionRequestDto>>> GetPendingRequests([FromQuery] int userId, [FromQuery] string userType)
    {
        var query = new GetPendingRequestsQuery { UserId = userId, UserType = userType };
        var result = await _mediator.Send(query);
        return Ok(result);
    }

    [HttpGet("connections")]
    public async Task<ActionResult<List<ConnectionDto>>> GetUserConnections([FromQuery] int userId, [FromQuery] string userType)
    {
        var query = new GetUserConnectionsQuery { UserId = userId, UserType = userType };
        var result = await _mediator.Send(query);
        return Ok(result);
    }
}