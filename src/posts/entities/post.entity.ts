import {Column, Entity, PrimaryColumn, PrimaryGeneratedColumn} from 'typeorm'

@Entity('posts')
export class Post{
    //Establish the columns to create the migrations
    @PrimaryGeneratedColumn()
    id!:number;

    @Column({type:'varchar',length:255})
    title!:string;

    @Column({type:'varchar',length:255})
    description!:string;

    @Column({type:'timestamp', default: () => 'CURRENT_TIMESTAMP'})
    createdAt!: Date;

    @Column({type:'boolean', default: true})
    isActive!: boolean;

    @Column({type:'varchar', length:100, nullable: true})
    author!: string;
}