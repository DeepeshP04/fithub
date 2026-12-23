const field = (name, label, type = 'text', options = {}) => ({ name, label, type, ...options });
const status = (options = ['draft','published']) => field('publication_status','Publication status','select',{options,required:true});
const active = () => field('is_active','Active','boolean');
const order = () => field('display_order','Display order','number',{integer:true});

export const ENTITIES = {
  exercises: {
    table:'exercise_library',
    permission:'exercises',
    search:['name','slug','body_part','movement_pattern','training_objective','instructions'],
    readFilter:(actor) => actor.role === 'Founder' || actor.role === 'Manager'
      ? null
      : { where:'is_active = ? AND publication_status = ?', parameters:[1,'published'] },
    fields:[
      field('name','Exercise name','text',{required:true,max:160}),
      field('slug','Slug','slug',{required:true,max:180}),
      field('body_part','Body part','text',{required:true,max:100}),
      field('movement_pattern','Movement pattern','text',{required:true,max:100}),
      field('training_objective','Training objective','text',{required:true,max:100}),
      field('instructions','Exercise instructions','textarea',{required:true,max:5000}),
      field('image_url','Demonstration image URL','url',{max:500}),
      field('demo_video_url','Demonstration video URL','url',{max:500}),
      order(),active(),status(),
    ],
  },
  services: {
    table:'services', permission:'services', search:['name','slug','short_description'],
    fields:[
      field('name','Service name','text',{required:true,max:140}),field('slug','Slug','slug',{required:true,max:160}),
      field('short_description','Short description','textarea',{required:true,max:500}),field('full_description','Full description','textarea'),
      field('cover_image','Cover image URL','url'),field('gallery_images','Gallery image URLs','json'),field('benefits','Benefits','json'),
      field('features','Features','json'),field('suitable_audience','Suitable audience','textarea'),field('related_facilities','Related facilities','json'),
      field('cta_label','CTA label'),field('cta_destination','CTA destination','url'),order(),active(),status(),
      field('seo_title','SEO title','text',{max:180}),field('seo_description','SEO description','textarea',{max:320}),
    ],
  },
  facilities: {
    table:'facilities',permission:'facilities',search:['name','slug','description','availability'],
    fields:[
      field('category_id','Category ID','number',{integer:true}),field('name','Facility name','text',{required:true,max:140}),
      field('slug','Slug','slug',{required:true,max:160}),field('description','Description','textarea'),
      field('images','Images','json'),field('equipment_list','Equipment','json'),field('amenities','Amenities','json'),
      field('capacity','Capacity','number',{integer:true}),field('availability','Availability'),
      order(),active(),status(),
    ],
  },
  memberships: {
    table:'memberships',permission:'memberships',search:['name','slug','description'],
    fields:[
      field('name','Plan name','text',{required:true,max:100}),field('slug','Slug','slug',{required:true,max:120}),
      field('price','Price','number'),field('duration','Duration','text',{required:true,max:60}),
      field('description','Description','textarea'),field('benefits','Benefits','json'),
      field('facilities_included','Facilities included','json'),field('services_included','Services included','json'),
      field('is_featured','Featured plan','boolean'),order(),active(),status(['draft','published']),
      field('cta_label','CTA label'),
    ],
  },
  gallery: {
    table:'gallery_images',permission:'gallery',search:['title','caption','category','alt_text'],
    createPermission:'gallery.upload',
    fields:[
      field('title','Image title','text',{required:true,max:160}),field('caption','Caption','textarea',{max:500}),
      field('category','Category','select',{required:true,options:['Gym','Sports','Fitness classes','Recreation','Events','Community','Facilities']}),
      field('alt_text','Alt text','text',{required:true,max:250}),field('image_url','Image URL','url',{required:true}),
      field('featured','Featured','boolean'),order(),active(),status(),
    ],
  },
  events: {
    table:'events',permission:'events',search:['title','slug','category','location'],
    fields:[
      field('title','Event title','text',{required:true,max:160}),field('slug','Slug','slug',{required:true,max:180}),
      field('category','Category','text',{required:true,max:80}),field('description','Description','textarea',{required:true}),
      field('cover_image','Cover image URL','url'),field('start_date','Start date','date',{required:true}),
      field('end_date','End date','date'),field('start_time','Start time','time'),field('end_time','End time','time'),
      field('location','Location','text',{max:200}),field('registration_info','Registration information','textarea'),
      field('cta_label','CTA label'),field('cta_destination','CTA destination','url'),field('featured','Featured','boolean'),status(),
    ],
  },
  team: {
    table:'team_members',permission:'team',search:['name','role','specialty'],
    fields:[
      field('name','Name','text',{required:true,max:140}),field('role','Role','text',{required:true,max:100}),
      field('specialty','Specialty','text',{max:160}),field('bio','Bio','textarea'),
      field('profile_image','Profile image URL','url'),field('social_links','Social links','json'),
      order(),active(),status(),
    ],
  },
  testimonials: {
    table:'testimonials',permission:'testimonials',search:['member_name','review','related_service'],
    fields:[
      field('member_name','Member name','text',{required:true,max:140}),field('review','Review','textarea',{required:true}),
      field('rating','Rating','number',{required:true,integer:true,min:1,max:5}),field('profile_image','Profile image URL','url'),
      field('related_service','Related service','text',{max:160}),field('featured','Featured','boolean'),status(),
    ],
  },
  faqs: {
    table:'faqs',permission:'faqs',search:['question','answer','category'],
    fields:[
      field('question','Question','textarea',{required:true,max:500}),field('answer','Answer','textarea',{required:true}),
      field('category','Category','text',{required:true,max:80}),order(),status(),
    ],
  },
  careers: {
    table:'career_jobs',permission:'careers',search:['job_title','department','location'],
    fields:[
      field('job_title','Job title','text',{required:true,max:160}),field('department','Department','text',{max:100}),
      field('location','Location','text',{required:true,max:180}),field('employment_type','Employment type','text',{required:true,max:80}),
      field('description','Description','textarea',{required:true}),field('responsibilities','Responsibilities','json'),
      field('requirements','Requirements','json'),field('deadline','Deadline','date'),
      field('status','Job status','select',{required:true,options:['open','closed']}),status(),
    ],
  },
  'contact-submissions': {
    table:'contact_submissions',permission:'enquiries',search:['name','email','phone','enquiry_type','message'],
    fields:[
      field('name','Name','text',{required:true,max:140}),field('email','Email','email',{required:true,max:190}),
      field('phone','Phone','text',{required:true,max:50}),field('enquiry_type','Enquiry type','text',{required:true,max:100}),
      field('message','Message','textarea',{required:true}),field('status','Status','select',{required:true,options:['new','in_progress','contacted','resolved']}),
      field('internal_notes','Internal notes','textarea'),
    ],
    createPermission:null,deletePermission:'enquiries.delete',updatePermission:'enquiries.update',
  },
};

export function getEntity(resource) {
  return ENTITIES[resource] || null;
}

export function getEntityPermission(entity, action) {
  if (entity[`${action}Permission`] === null) return null;
  return entity[`${action}Permission`] || `${entity.permission}.${action}`;
}

export function getEntityReadFilter(entity, actor) {
  return entity.readFilter?.(actor) || null;
}
