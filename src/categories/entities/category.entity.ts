import { Property } from "src/properties/entities/property.entity";
import { User } from "../../users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('categories')
export class Category {

    @PrimaryGeneratedColumn()
    id!:number;

    @Column()
    name!:string;

    //Primer argumento, funcion flecha con modelo, relacionado, Segundo nullable=T/F
    @ManyToOne(()=>User,{nullable:false})
    @JoinColumn({name:'created_by_id'})

    //Relations
    @OneToMany(()=>Property,(property)=>property.category)
    properties!:Property[];


    @Column({name:'created_by_id'})
    createdById!:number;

    @Column({default:true})
    active!:boolean;

    @CreateDateColumn()
    createdAt!:Date;

    @UpdateDateColumn()
    updatedAt!:Date;
}
