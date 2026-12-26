const PREFIX = "bucket-";

/** A drop bucket's droppable id; distinct from its column's, which stays registered underneath. */
export const bucketId = (columnKey: string) => `${PREFIX}${columnKey}`;

export const isBucketId = (id: string) => id.startsWith(PREFIX);

/** The column a droppable stands for, whether it's the column itself or its bucket. */
export const columnKeyOf = (id: string) =>
  isBucketId(id) ? id.slice(PREFIX.length) : id;
