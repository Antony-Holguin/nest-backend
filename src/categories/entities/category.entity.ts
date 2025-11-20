import { User } from "../../users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('categories')
export class Category {

    @PrimaryGeneratedColumn()
    id!:number;

    @Column()
    name!:string;

    //Primer argumento, funcion flecha con modelo, relacionado, Segundo nullable=T/F
    @ManyToOne(()=>User,{nullable:false})
    @JoinColumn({name:'created_by_id'})


    @Column({name:'created_by_id'})
    createdById!:number;

    @Column({default:true})
    active!:boolean;

    @CreateDateColumn()
    createdAt!:Date;

    @UpdateDateColumn()
    updatedAt!:Date;
}
