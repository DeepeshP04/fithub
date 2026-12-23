const field=(name,label,type='text',options={})=>({name,label,type,...options});
const status=()=>field('publication_status','Publication status','select',{required:true,options:['draft','published']});
const active=()=>field('is_active','Active','boolean');
const order=()=>field('display_order','Display order','number');
export const ADMIN_MODULES={
  exercises:{
    title:'Exercise Library',permission:'exercises',endpoint:'exercises',canCreate:true,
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
    columns:[
      {key:'name',label:'Exercise'},
      {key:'body_part',label:'Body part'},
      {key:'movement_pattern',label:'Movement'},
      {key:'training_objective',label:'Objective'},
      {key:'is_active',label:'Active',boolean:true},
      {key:'publication_status',label:'Visibility',status:true},
    ],
  },
  services:{
    title:'Services',permission:'services',endpoint:'services',canCreate:true,
    fields:[
      field('name','Service name','text',{required:true}),field('slug','Slug','slug',{required:true}),
      field('short_description','Short description','textarea',{required:true}),field('full_description','Full description','textarea'),
      field('cover_image','Cover image URL','url'),field('gallery_images','Gallery image URLs','json'),field('benefits','Benefits','json'),
      field('features','Features','json'),field('suitable_audience','Suitable audience','textarea'),field('related_facilities','Related facilities','json'),
      field('cta_label','CTA label'),field('cta_destination','CTA destination','url'),order(),active(),status(),
      field('seo_title','SEO title'),field('seo_description','SEO description','textarea'),
    ],
    columns:[{key:'name',label:'Name'},{key:'slug',label:'Slug'},{key:'short_description',label:'Description',wide:true},{key:'publication_status',label:'Status',status:true}],
  },
  facilities:{
    title:'Facilities',permission:'facilities',endpoint:'facilities',canCreate:true,
    fields:[
      field('category_id','Category ID','number',{integer:true}),field('name','Facility name','text',{required:true}),
      field('slug','Slug','slug',{required:true}),field('description','Description','textarea'),
      field('images','Images','json'),field('equipment_list','Equipment','json'),field('amenities','Amenities','json'),
      field('capacity','Capacity','number'),field('availability','Availability'),order(),active(),status(),
    ],
    columns:[{key:'name',label:'Name'},{key:'slug',label:'Slug'},{key:'availability',label:'Availability'},{key:'is_active',label:'Active',boolean:true},{key:'publication_status',label:'Status',status:true}],
  },
  gallery:{
    title:'Gallery',permission:'gallery',endpoint:'gallery',canCreate:true,
    createPermission:'gallery.upload',
    fields:[
      field('title','Image title','text',{required:true}),field('caption','Caption','textarea'),
      field('category','Category','select',{required:true,options:['Gym','Sports','Fitness classes','Recreation','Events','Community','Facilities']}),
      field('alt_text','Alt text','text',{required:true}),field('image_url','Image URL','url',{required:true}),
      field('featured','Featured','boolean'),order(),active(),status(),
    ],
    columns:[{key:'image_url',label:'Image'},{key:'title',label:'Title'},{key:'category',label:'Category'},{key:'publication_status',label:'Status',status:true}],
  },
  memberships:{
    title:'Memberships',permission:'memberships',endpoint:'memberships',canCreate:true,
    fields:[
      field('name','Plan name','text',{required:true}),field('slug','Slug','slug',{required:true}),
      field('price','Price','number'),field('duration','Duration','text',{required:true}),field('description','Description','textarea'),
      field('benefits','Benefits','json'),field('facilities_included','Facilities included','json'),field('services_included','Services included','json'),
      field('is_featured','Featured plan','boolean'),order(),active(),status(),field('cta_label','CTA label'),
    ],
    columns:[{key:'name',label:'Plan'},{key:'price',label:'Price'},{key:'duration',label:'Duration'},{key:'is_active',label:'Active',boolean:true},{key:'publication_status',label:'Status',status:true}],
  },
  events:{
    title:'Events',permission:'events',endpoint:'events',canCreate:true,
    fields:[
      field('title','Event title','text',{required:true}),field('slug','Slug','slug',{required:true}),
      field('category','Category','text',{required:true}),field('description','Description','textarea',{required:true}),
      field('cover_image','Cover image URL','url'),field('start_date','Start date','date',{required:true}),
      field('end_date','End date','date'),field('start_time','Start time','time'),field('end_time','End time','time'),
      field('location','Location'),field('registration_info','Registration information','textarea'),
      field('cta_label','CTA label'),field('cta_destination','CTA destination','url'),field('featured','Featured','boolean'),status(),
    ],
    columns:[{key:'title',label:'Title'},{key:'category',label:'Category'},{key:'start_date',label:'Date'},{key:'publication_status',label:'Status',status:true}],
  },
  team:{
    title:'Team',permission:'team',endpoint:'team',canCreate:true,
    fields:[field('name','Name','text',{required:true}),field('role','Role','text',{required:true}),field('specialty','Specialty'),field('bio','Bio','textarea'),field('profile_image','Profile image URL','url'),field('social_links','Social links','json'),order(),active(),status()],
    columns:[{key:'profile_image',label:'Profile'},{key:'name',label:'Name'},{key:'role',label:'Role'},{key:'is_active',label:'Active',boolean:true},{key:'publication_status',label:'Status',status:true}],
  },
  testimonials:{
    title:'Testimonials',permission:'testimonials',endpoint:'testimonials',canCreate:true,
    fields:[field('member_name','Member name','text',{required:true}),field('review','Review','textarea',{required:true}),field('rating','Rating','number',{required:true,min:1,max:5}),field('profile_image','Profile image URL','url'),field('related_service','Related service'),field('featured','Featured','boolean'),status()],
    columns:[{key:'member_name',label:'Member'},{key:'review',label:'Review',wide:true},{key:'rating',label:'Rating'},{key:'publication_status',label:'Status',status:true}],
  },
  faqs:{
    title:'FAQs',permission:'faqs',endpoint:'faqs',canCreate:true,
    fields:[field('question','Question','textarea',{required:true}),field('answer','Answer','textarea',{required:true}),field('category','Category','text',{required:true}),order(),status()],
    columns:[{key:'question',label:'Question',wide:true},{key:'category',label:'Category'},{key:'publication_status',label:'Status',status:true}],
  },
  careers:{
    title:'Careers',permission:'careers',endpoint:'careers',canCreate:true,
    fields:[field('job_title','Job title','text',{required:true}),field('department','Department'),field('location','Location','text',{required:true}),field('employment_type','Employment type','text',{required:true}),field('description','Description','textarea',{required:true}),field('responsibilities','Responsibilities','json'),field('requirements','Requirements','json'),field('deadline','Deadline','date'),field('status','Job status','select',{required:true,options:['open','closed']}),status()],
    columns:[{key:'job_title',label:'Job title'},{key:'department',label:'Department'},{key:'location',label:'Location'},{key:'status',label:'Status',status:true},{key:'publication_status',label:'Published',status:true}],
  },
  'contact-submissions':{
    title:'Contact submissions',permission:'enquiries',endpoint:'contact-submissions',canCreate:false,
    fields:[field('name','Name','text',{required:true}),field('email','Email','email',{required:true}),field('phone','Phone','text',{required:true}),field('enquiry_type','Enquiry type','text',{required:true}),field('message','Message','textarea',{required:true}),field('status','Status','select',{required:true,options:['new','in_progress','contacted','resolved']}),field('internal_notes','Internal notes','textarea')],
    columns:[{key:'name',label:'Name'},{key:'email',label:'Email'},{key:'enquiry_type',label:'Type'},{key:'status',label:'Status',status:true},{key:'submitted_at',label:'Received'}],
  },
};
