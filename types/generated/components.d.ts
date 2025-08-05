import type { Schema, Struct } from '@strapi/strapi';

export interface SharedKeywordLinks extends Struct.ComponentSchema {
  collectionName: 'components_shared_keyword_links';
  info: {
    displayName: 'keywordLinks';
  };
  attributes: {
    keyword: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'shared.keyword-links': SharedKeywordLinks;
    }
  }
}
