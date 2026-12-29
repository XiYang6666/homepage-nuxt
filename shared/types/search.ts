export interface SearchSection {
    id?: string;
    title: string;
    content: string;
    code: string;
}

export interface SearchDocument {
    path: string;
    title: string;
    published: string;
    description: string;
    category?: string;
    tags?: string[];
    sections: SearchSection[];
}
