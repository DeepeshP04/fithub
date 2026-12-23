import { pool } from '../config/db.js';
import { PERMISSIONS, MANAGER_DEFAULT_PERMISSIONS, STAFF_ROLES } from '../config/permissions.js';

export async function seedSystemData(connection = pool) {
  const roleDescriptions = {
    Founder:'Full access to FITHUB administration',
    Manager:'Operational content management access',
    Trainer:'Staff account for trainer workflows',
    Physiotherapist:'Staff account for physiotherapy workflows',
  };
  for (const role of ['Founder', ...STAFF_ROLES]) {
    await connection.execute(
      'INSERT IGNORE INTO roles (name, description) VALUES (?, ?)',
      [role,roleDescriptions[role]]
    );
  }
  for (const permission of PERMISSIONS) {
    await connection.execute('INSERT IGNORE INTO permissions (name) VALUES (?)', [permission]);
  }
  const [roles] = await connection.execute(
    'SELECT id, name FROM roles WHERE name IN (?, ?, ?, ?)',
    ['Founder','Manager','Trainer','Physiotherapist']
  );
  const roleIds = Object.fromEntries(roles.map((role) => [role.name, role.id]));
  const [permissionRows] = await connection.execute('SELECT id, name FROM permissions');
  const permissionIds = Object.fromEntries(permissionRows.map((item) => [item.name, item.id]));

  for (const permission of PERMISSIONS) {
    await connection.execute(
      'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
      [roleIds.Founder, permissionIds[permission]]
    );
  }
  for (const permission of MANAGER_DEFAULT_PERMISSIONS) {
    await connection.execute(
      'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
      [roleIds.Manager, permissionIds[permission]]
    );
  }
  for (const role of ['Trainer','Physiotherapist']) {
    await connection.execute(
      'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
      [roleIds[role], permissionIds['clients.view']]
    );
    for (const permission of ['assessments.view','assessments.create','exercises.view']) {
      await connection.execute(
        'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
        [roleIds[role], permissionIds[permission]]
      );
    }
  }

  const categories = [
    ['Gym floor','gym-floor'],['Cardio','cardio'],['Strength equipment','strength-equipment'],
    ['Sports courts','sports-courts'],['Group studios','group-studios'],['Functional training','functional-training'],
    ['Recreation','recreation'],['Locker rooms','locker-rooms'],['Lounge','lounge'],['Other amenities','other-amenities'],
  ];
  for (const [name, slug] of categories) {
    await connection.execute('INSERT IGNORE INTO facility_categories (name, slug) VALUES (?, ?)', [name, slug]);
  }
  await connection.execute(
    `INSERT IGNORE INTO business_settings
       (id, business_name, phone, email, address, announcement_text, cta_text, seo_title)
     VALUES (1, 'FITHUB', '+91 98765 43210', 'hello@fithubdemo.com', 'Agra, India', 'MEMBERSHIP OPEN · COME TRY US', 'JOIN FITHUB', 'FITHUB — Move. Play. Belong.')`
  );
  for (const day of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']) {
    await connection.execute(
      'INSERT IGNORE INTO opening_hours (day_of_week, opening_time, closing_time, is_closed) VALUES (?, ?, ?, 0)',
      [day,'06:00:00','22:00:00']
    );
  }

  await seedDemoContent(connection);
}

async function seedDemoContent(connection) {
  const services = [
    ['Fitness & Gym','gym','A complete training floor for strength, cardio and everyday movement.',
      'Build a balanced routine with expert guidance and modern training equipment.',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85',
      ['Strength and cardio guidance','Progress tracking','Friendly coaching'],
      ['Free weights','Cardio machines','Functional training'], 'All fitness levels',
      1],
    ['Sports & Games','sports','Courts and turf for casual games and competitive team play.',
      'Join a social game or develop your skills with structured court and field sessions.',
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=85',
      ['Flexible court bookings','Team practice','Equipment hire'],
      ['Basketball','Badminton','Football'], 'Beginners to competitive players', 2],
    ['Group Classes','group-classes','High-energy classes that make fitness social and motivating.',
      'Choose from strength, yoga, mobility, HIIT and dance sessions led by experienced coaches.',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=85',
      ['Small and large group options','All-level coaching','Weekly timetable'],
      ['HIIT','Yoga','Strength circuits'], 'Adults and active beginners', 3],
    ['Personal Training','personal-training','One-to-one coaching shaped around your goals and schedule.',
      'Work with a trainer on a personalised plan, technique and measurable progress.',
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=85',
      ['Personalised plan','Regular check-ins','Goal tracking'],
      ['Coaching','Movement assessment','Nutrition guidance'], 'Members seeking individual support', 4],
    ['Physiotherapy','physiotherapy','Assessment and guided support for pain, injury and recovery.',
      'Meet a physiotherapist for individual assessment and a practical route back to movement.',
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=85',
      ['Individual assessment','Rehabilitation planning','Progress reviews'],
      ['Treatment','Therapeutic exercise','Mobility support'], 'People returning from injury', 5],
    ['Rehab & Recovery','rehab-recovery','A supported path back to everyday movement and sport.',
      'Build capacity gradually with professional guidance and recovery-focused facilities.',
      'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1200&q=85',
      ['Progressive exercise','Recovery sessions','Coach collaboration'],
      ['Mobility','Strength rebuilding','Balance work'], 'People with rehabilitation goals', 6],
    ['Sports Nutrition','nutrition','Practical nutrition coaching for training and everyday wellbeing.',
      'Create realistic eating habits that support energy, recovery and long-term progress.',
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=85',
      ['Individual consultation','Hydration guidance','Habit support'],
      ['Meal planning','Training fuelling','Progress check-ins'], 'Active members and athletes', 7],
    ['Kids & Youth','kids','Joyful movement and skill-building programmes for young people.',
      'Age-aware sessions build confidence, coordination and a lasting interest in sport.',
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=85',
      ['Qualified coaches','Age-appropriate activities','Progress feedback'],
      ['Kids fitness','Youth sports','Family activities'], 'Children and teenagers', 8],
    ['Recreation','recreation','Drop in for social games, relaxation and new experiences.',
      'Make active time easy with flexible recreational activities for individuals and families.',
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85',
      ['Flexible drop-in access','Social activities','Seasonal events'],
      ['Table games','Leisure activities','Community play'], 'All ages', 9],
  ];
  for (const [name,slug,shortDescription,fullDescription,coverImage,benefits,features,audience,order] of services) {
    await connection.execute(
      `INSERT IGNORE INTO services
       (name, slug, short_description, full_description, cover_image, gallery_images, benefits, features,
        suitable_audience, cta_label, cta_destination, display_order, is_active, publication_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Explore service', ?, ?, 1, 'published')`,
      [name,slug,shortDescription,fullDescription,coverImage,
       JSON.stringify([]),JSON.stringify(benefits),JSON.stringify(features),audience,
       `/services/${slug}`,order]
    );
  }

  const [[gymCategory],[sportsCategory],[studioCategory],[recreationCategory]] = await Promise.all([
    connection.execute("SELECT id FROM facility_categories WHERE slug = 'gym-floor' LIMIT 1"),
    connection.execute("SELECT id FROM facility_categories WHERE slug = 'sports-courts' LIMIT 1"),
    connection.execute("SELECT id FROM facility_categories WHERE slug = 'group-studios' LIMIT 1"),
    connection.execute("SELECT id FROM facility_categories WHERE slug = 'recreation' LIMIT 1"),
  ]);
  const categoryIds = {
    gym:gymCategory[0]?.id,
    sports:sportsCategory[0]?.id,
    studio:studioCategory[0]?.id,
    recreation:recreationCategory[0]?.id,
  };
  const facilities = [
    [categoryIds.gym,'Strength & Free Weights','strength-and-free-weights','A spacious strength zone with racks, benches and free weights.', ['Squat racks','Olympic bars','Cable machines'], ['Towels','Coach support'],40,'Open 06:00-22:00',1],
    [categoryIds.sports,'Basketball & Badminton Courts','sports-court','Indoor courts for practice, pick-up games and league play.', ['Basketball hoops','Badminton nets','Court flooring'], ['Equipment hire','Court booking'],60,'Courts available by booking',2],
    [categoryIds.studio,'Yoga & Mobility Studio','group-studio','A calm, purpose-built studio for yoga, mobility and recovery classes.', ['Yoga mats','Mobility blocks','Studio sound system'], ['Changing rooms','Small lockers'],24,'Classes throughout the day',3],
    [categoryIds.gym,'Cardio Training Zone','cardio-zone','Cardio equipment with a clear view, excellent ventilation and heart-rate monitoring.', ['Treadmills','Cross trainers','Exercise bikes'], ['Water station','Charging shelf'],35,'Open throughout club hours',4],
    [categoryIds.recreation,'Community Recreation Zone','recreation-zone','Flexible social space for table games, workshops and community activities.', ['Table tennis','Board games','Lounge seating'], ['Cafe access','Accessible entry'],50,'Daily 08:00-21:00',5],
    [categoryIds.gym,'Recovery & Mobility Suite','recovery-suite','A quiet area for stretching, assisted recovery and post-training mobility work.', ['Foam rollers','Stretch mats','Massage tools'], ['Recovery lounge','Guided sessions'],20,'Open 09:00-20:00',6],
  ];
  for (const [categoryId,name,slug,description,equipment,amenities,capacity,availability,order] of facilities) {
    await connection.execute(
      `INSERT IGNORE INTO facilities
       (category_id, name, slug, description, images, equipment_list, amenities, capacity, availability,
        display_order, is_active, publication_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published')`,
      [categoryId,name,slug,description,JSON.stringify([]),JSON.stringify(equipment),
       JSON.stringify(amenities),capacity,availability,order]
    );
  }

  const gallery = [
    ['Strength training floor','Members training in the strength zone','Gym','Strength training floor','https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85',1,1],
    ['Basketball game','A friendly basketball match','Sports','Indoor basketball game','https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=85',2,1],
    ['Yoga class','Community yoga class','Fitness classes','Group yoga class','https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=85',3,1],
    ['Community workout','Members training together','Community','Community fitness session','https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85',4,0],
    ['Youth activity','Young members enjoying a movement session','Community','Youth activity','https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=85',5,0],
    ['Recreation games','Members playing together','Recreation','Social recreation area','https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1200&q=85',6,0],
    ['Football practice','Outdoor football training','Sports','Football practice','https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=85',7,0],
    ['Personal coaching','A coach guiding a member','Fitness','Personal training session','https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=85',8,0],
    ['Group studio','A welcoming group fitness studio','Facilities','Group studio','https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=85',9,0],
  ];
  for (const [title,caption,category,altText,imageUrl,order,featured] of gallery) {
    await connection.execute(
      `INSERT INTO gallery_images (title, caption, category, alt_text, image_url, featured, display_order, is_active, publication_status)
       SELECT ?, ?, ?, ?, ?, ?, ?, 1, 'published'
       WHERE NOT EXISTS (SELECT 1 FROM gallery_images WHERE title = ?)`,
      [title,caption,category,altText,imageUrl,featured,order,title]
    );
  }

  const team = [
    ['Arjun Mehta','Head Coach','Strength & conditioning','Arjun helps members build sustainable strength through clear, progressive coaching.',
     'https://images.unsplash.com/photo-1567013127542-490d757e6349?auto=format&fit=crop&w=800&q=85',1],
    ['Neha Kapoor','Yoga & Mobility Instructor','Yoga, mobility and recovery','Neha creates calm, inclusive sessions that improve flexibility and body awareness.',
     'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=85',2],
    ['Rahul Sharma','Sports Coordinator','Team sports and court programmes','Rahul organises competitive and social sport for every experience level.',
     'https://images.unsplash.com/photo-1531386450457-43d93baba9ab?auto=format&fit=crop&w=800&q=85',3],
    ['Priya Verma','Sports Physiotherapist','Injury assessment and rehabilitation','Priya supports members with individual movement assessment and rehabilitation planning.',
     'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=85',4],
    ['Kabir Singh','Nutrition Coach','Sports nutrition and habits','Kabir makes practical nutrition guidance feel achievable around real schedules.',
     'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85',5],
    ['Maya Rao','Youth Activities Lead','Youth fitness and community programmes','Maya helps young members develop confidence, coordination and a love of movement.',
     'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85',6],
  ];
  for (const [name,role,specialty,bio,imageUrl,order] of team) {
    await connection.execute(
      `INSERT INTO team_members (name, role, specialty, bio, profile_image, social_links, display_order, is_active, publication_status)
       SELECT ?, ?, ?, ?, ?, ?, ?, 1, 'published'
       WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name = ?)`,
      [name,role,specialty,bio,imageUrl,JSON.stringify({}),order,name]
    );
  }

  const memberships = [
    ['Essential','essential',1499,'Monthly','Gym floor, cardio and basic group class access.', ['Gym floor','Cardio zone','Locker access'],['Fitness & gym'],0,1],
    ['Active','active',2499,'Monthly','Flexible club access for training, classes and social sport.', ['All gyms','Group studios','Sports courts'],['Group classes','Sports'],1,2],
    ['Unlimited','unlimited',3999,'Monthly','Our complete membership with classes, sport and priority booking.', ['All facilities','Priority booking','Guest pass'],['All services'],1,3],
  ];
  for (const [name,slug,price,duration,description,benefits,facilitiesIncluded,featured,order] of memberships) {
    await connection.execute(
      `INSERT IGNORE INTO memberships
       (name, slug, price, duration, description, benefits, facilities_included, services_included,
        is_featured, display_order, is_active, cta_label, publication_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'Choose plan', 'published')`,
      [name,slug,price,duration,description,JSON.stringify(benefits),JSON.stringify(facilitiesIncluded),
       JSON.stringify(facilitiesIncluded),featured,order]
    );
  }

  const events = [
    ['FITHUB Community Fun Run','community-fun-run','Community','A friendly all-ages 5K with warm-up, guided finish and club breakfast.',
     'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=85','2026-12-13','2026-12-13','06:30:00','10:00:00','FITHUB Main Campus','Register at reception','Register',1],
    ['Strength Foundations Workshop','strength-foundations','Workshop','Learn technique and programming for a safer, stronger training routine.',
     'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85','2026-12-19','2026-12-19','16:00:00','18:00:00','Strength Studio','Limited places','Reserve place',0],
    ['Youth Sports Saturday','youth-sports-saturday','Youth','A supervised morning of skills, games and team activities for young members.',
     'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=85','2027-01-09','2027-01-09','09:00:00','12:00:00','Sports Courts','Parent consent required','Join the team',0],
  ];
  for (const [title,slug,category,description,image,startDate,endDate,startTime,endTime,location,registration,cta,featured] of events) {
    await connection.execute(
      `INSERT IGNORE INTO events
       (title, slug, category, description, cover_image, start_date, end_date, start_time, end_time,
        location, registration_info, cta_label, cta_destination, featured, publication_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '/contact', ?, 'published')`,
      [title,slug,category,description,image,startDate,endDate,startTime,endTime,location,registration,cta,featured]
    );
  }

  const testimonials = [
    ['Ananya Gupta','FITHUB helped me build a routine I actually look forward to. The coaches make every session feel achievable.',5,'Strength & Gym',1],
    ['Vikram Joshi','The mix of courts, classes and recovery facilities means my whole family finds something to enjoy.',5,'Club membership',1],
    ['Sara Khan','My physiotherapy programme was clear, progressive and easy to fit around work.',5,'Physiotherapy',0],
    ['Dev Malhotra','The youth coaches are welcoming and patient. My son has grown much more confident.',5,'Kids & Youth',0],
  ];
  for (const [name,review,rating,relatedService,featured] of testimonials) {
    await connection.execute(
      `INSERT INTO testimonials (member_name, review, rating, profile_image, related_service, featured, publication_status)
       SELECT ?, ?, ?, NULL, ?, ?, 'published'
       WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE member_name = ?)`,
      [name,review,rating,relatedService,featured,name]
    );
  }

  const faqs = [
    ['Can I try FITHUB before joining?','Yes. Contact the team to arrange a club tour or introductory session.','Membership',1],
    ['Do I need to book group classes?','Some classes accept drop-ins, while popular sessions may require a booking.','Classes',2],
    ['Are facilities suitable for beginners?','Yes. Coaches and staff can help you get started and find an appropriate pace.','General',3],
    ['Can I bring children?','Children are welcome in designated areas and youth programmes. Some activities have age restrictions.','Youth',4],
    ['What should I bring for my first workout?','Bring comfortable training clothes, supportive shoes and a water bottle.','General',5],
  ];
  for (const [question,answer,category,order] of faqs) {
    await connection.execute(
      `INSERT INTO faqs (question, answer, category, display_order, publication_status)
       SELECT ?, ?, ?, ?, 'published'
       WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = ?)`,
      [question,answer,category,order,question]
    );
  }

  const careers = [
    ['Strength & Conditioning Coach','Fitness','Agra','Full-time','Coach members across the gym floor and deliver safe, progressive strength programmes.', ['Run personal and small-group sessions','Complete member assessments','Support floor operations'], ['Recognised fitness coaching qualification','First-aid certification','Strong communication skills'],'2026-12-31'],
    ['Group Fitness Instructor','Classes','Agra','Part-time','Lead energetic and welcoming group sessions for mixed-ability members.', ['Prepare and deliver classes','Adapt movements safely','Create a positive studio environment'], ['Group fitness qualification','Current first-aid certification','Experience teaching groups'],'2027-01-15'],
    ['Community Events Coordinator','Community','Agra','Full-time','Plan club activities and create engaging experiences for members and local partners.', ['Coordinate events','Manage member communication','Work with coaches and venues'], ['Event or community experience','Excellent organisation','Confident written communication'],'2027-01-31'],
  ];
  for (const [title,department,location,type,description,responsibilities,requirements,deadline] of careers) {
    await connection.execute(
      `INSERT INTO career_jobs
       (job_title, department, location, employment_type, description, responsibilities, requirements, deadline, status, publication_status)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'open', 'published'
       WHERE NOT EXISTS (SELECT 1 FROM career_jobs WHERE job_title = ?)`,
      [title,department,location,type,description,JSON.stringify(responsibilities),
       JSON.stringify(requirements),deadline,title]
    );
  }
}
