import type { CollectionEntry } from 'astro:content'

export type Block = NonNullable<CollectionEntry<'pages'>['data']['blocks']>[number]
export type BlockOf<K extends Block['_block']> = Extract<Block, { _block: K }>
