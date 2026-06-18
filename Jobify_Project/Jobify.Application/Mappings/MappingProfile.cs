using AutoMapper;
using Jobify.Application.Features.Auth.DTOs;
using Jobify.Application.Features.CVs.DTOs;
using Jobify.Application.Features.Interviews.DTOs;
using Jobify.Application.Features.Network.DTOs;
using Jobify.Domain.Entities;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace Jobify.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Auth mappings
        CreateMap<User, UserDto>();
        CreateMap<User, AuthResponseDto>();

        // CV mappings
        CreateMap<CV, CVDto>()
            .ForMember(dest => dest.Skills, opt => opt.MapFrom(src => src.Skills))
            .ForMember(dest => dest.Experiences, opt => opt.MapFrom(src => src.Experiences))
            .ForMember(dest => dest.Certificates, opt => opt.MapFrom(src => src.Certificates));

        CreateMap<Skill, SkillDto>();
        CreateMap<Experience, ExperienceDto>();
        CreateMap<Certificate, CertificateDto>();

        // Interview mappings
        CreateMap<Interview, InterviewDto>()
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
            .ForMember(dest => dest.Questions, opt => opt.MapFrom(src => src.Questions));

        CreateMap<InterviewQuestion, QuestionDto>();
        CreateMap<InterviewQuestion, QuestionResultDto>();

        // Network mappings
        CreateMap<Connection, ConnectionDto>()
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
            .ForMember(dest => dest.ConnectedAt, opt => opt.MapFrom(src => src.UpdatedAt ?? src.CreatedAt));

        CreateMap<Connection, ConnectionRequestDto>()
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));
    }
}