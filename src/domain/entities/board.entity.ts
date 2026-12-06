import { IconColor, TaskTag } from "../../generated/enums";
import { CategoryEntity } from "./category.entity";

export interface BoardMetaData {
  total: number;
  numNotApplicableTasks: number;
  numCompletedTasks: number;
  numStartedTasks: number;
  numNotStartedTasks: number;
}

interface BoardProps {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  iconColor: IconColor;
  userId: number;
  statusColumns: CategoryEntity[] | null;
  tags: TaskTag[] | null;
  meta: BoardMetaData | null;
}

export class BoardEntity {
  public readonly id: number;
  public readonly name: string;
  public readonly slug: string;
  public readonly description: string;
  public readonly icon: string;
  public readonly iconColor: IconColor;
  public readonly userId: number;
  public readonly statusColumns: CategoryEntity[] | null;
  public readonly tags: TaskTag[] | null;
  public readonly meta: BoardMetaData | null;

  constructor(options: BoardProps) {
    const {
      id,
      name,
      slug,
      userId,
      description,
      icon,
      iconColor,
      statusColumns = null,
      tags = null,
      meta = null,
    } = options;

    this.id = id;
    this.name = name;
    this.slug = slug;
    this.icon = icon;
    this.iconColor = iconColor;
    this.userId = userId;
    this.description = description;
    this.statusColumns = statusColumns;
    this.tags = tags;
    this.meta = meta;
  }

  public static fromObject = (object: Record<string, any>): BoardEntity => {
    const {
      id,
      _id,
      name,
      slug,
      icon,
      icon_color,
      user_id,
      description,
      status_columns,
      tags,
      meta,
    } = object;

    const boardInstace = new BoardEntity({
      id: id ?? _id,
      name,
      slug,
      description,
      icon,
      iconColor: icon_color,
      userId: user_id,
      statusColumns: status_columns,
      tags,
      meta,
    });

    return boardInstace;
  };
}
