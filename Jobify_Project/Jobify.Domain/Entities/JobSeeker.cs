using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class JobSeeker : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? Title { get; set; } // مثلاً: "Software Engineer"
        public string? Summary { get; set; } // نبذة مختصرة عن الباحث عن عمل

        // العلاقات (Relationships)
        public ICollection<CV> CVs { get; set; } = new HashSet<CV>();
        public ICollection<Connection> Connections { get; set; } = new HashSet<Connection>();

    }
}
