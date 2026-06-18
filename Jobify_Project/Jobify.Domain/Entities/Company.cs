using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class Company : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public string CompanyName { get; set; } = string.Empty;
        public string? Website { get; set; }
        public string? Description { get; set; }
        public string? Industry { get; set; } // مثال: "تكنولوجيا", "تعليم", "صحة"

        // العلاقات
        public ICollection<JobPost>? JobPosts { get; set; }
    }
}
